"""Safe changes to EMS, one object at a time:  lock -> backup -> change -> compare -> publish -> read back -> log.
   from fixlib import *      (run with python3 from UAT)

   WORKFLOWS
   f = Flow('<workflow id>', 'FIN-B10', lane='finance')      stops when a colleague has unpublished changes or published less than 30 min ago
   f.show()                    the steps as a tree with ids            f.id('step name') / f.d('step name or id')  one step's settings
   f.set('step', {...} or function(d))     change one step; everything else of it is sent back as it was, then read again and compared
   f.add(after, type, name, cfg, action='', ws='', extra=None) -> id   f.remove('step') (only steps you added, or one you replaced)
   f.diff()                    what differs from the backup            f.publish(['step names that may differ'], 'what changed, plain words')
   f.drop()                    throw the unpublished change away       undo('<workflow id>', '<version id>')   back to an older version
   WORKSHEETS
   w = Sheet('Orders', 'SALES-B3', lane='sales')             w.c('Field') one field   w.rule('part of its name')   w.button('Name')   w.view('Name')
   w.change({'Field': {...} or function(c)}, 'what')         fields, pinned to the version read, only the named ones may differ
   w.add([field dicts], 'what')                              new fields (no controlId; the server gives the ids)
   w.save_rule(rule dict, 'what')                            a rule read with w.rule() and changed, or a new one without ruleId
   w.save_view(view dict, ['attributes changed'], 'what')    w.switch / buttons: see the guide
   log_fix(...)                                              the record of a repair, see the guide
"""
import base64, copy, datetime, json, os, re, subprocess, sys, time, concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import workflow as _wf, flow_node as _fn, worksheet as _ws
UAT = os.path.dirname(os.path.abspath(__file__)); FIX = f'{UAT}/fixes'; APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
ME = 'Boon Hong Chai (Travis)'; QUIET_MIN = 30
s = Session.load('nocoly')
START, BRANCH, PATH, ACTION, SEARCH, WEBHOOK, FORMULA, DELAY, MANY, CODE, SUB, CC = 0, 1, 2, 6, 7, 8, 9, 12, 13, 14, 16, 27
HEAVY = {'appList', 'controls', 'flowNodeList', 'flowNodeAppDtos', 'addControls', 'selectNodeObj', 'relationControls', 'flowNodeMap', 'formulaMap', 'template', 'smsRelationList', 'accountList', 'processList', 'filedControls'}
now = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8)))
stamp = lambda: now().strftime('%m-%d %H:%M:%S')


class Stop(Exception): pass


def say(*a, sep=" "): print(*a, sep=sep, flush=True)


def lock(obj, finding, lane=''):
    p = f'{FIX}/locks/{obj}'
    try: os.mkdir(p)
    except FileExistsError:
        o = json.load(open(p + '/who')) if os.path.exists(p + '/who') else {}
        if o.get('lane') != lane: raise Stop(f'{obj} is being changed by lane {o.get("lane")} for {o.get("finding")} since {o.get("at")}: do another finding first, then come back')
    json.dump({'lane': lane, 'finding': finding, 'at': stamp()}, open(p + '/who', 'w'))


def unlock(obj):
    p = f'{FIX}/locks/{obj}'
    if os.path.exists(p + '/who'): os.remove(p + '/who')
    if os.path.isdir(p): os.rmdir(p)


def change_log(**k):
    k['at'] = stamp()
    with open(f'{FIX}/changes.jsonl', 'a', encoding='utf-8') as h: h.write(json.dumps(k, ensure_ascii=False) + '\n')


def log_fix(lane, id, state, what, zh, objects=(), undo='', test='', seen='', left='', records=()):
    """state: done | partly | already_fixed | not_possible | not_a_fault | waiting.  what: one or two plain sentences for the team (English), zh: the same in simplified Chinese."""
    assert state in ('done', 'partly', 'already_fixed', 'not_possible', 'not_a_fault', 'waiting'), state
    with open(f'{FIX}/{lane}.jsonl', 'a', encoding='utf-8') as h:
        h.write(json.dumps(dict(id=id, state=state, what=what, zh=zh, objects=list(objects), undo=undo, test=test, seen=seen, left=left, records=list(records), at=stamp()), ensure_ascii=False) + '\n')
    say('logged', id, state)


def log_check(id, ok, seen, records=(), by=''):
    """the second tester's word on a repair: ok True or False, seen = what you saw, plain words"""
    with open(f'{FIX}/verify.jsonl', 'a', encoding='utf-8') as h: h.write(json.dumps(dict(id=id, ok=bool(ok), seen=seen, records=list(records), by=by, at=stamp()), ensure_ascii=False) + '\n')
    say('checked', id, 'works' if ok else 'BACK TO REPAIR')


def _clean(d): return {k: v for k, v in d.items() if k not in HEAVY}
def _canon(o):
    """for comparing: names that only echo another step, and empty values, do not count"""
    if isinstance(o, dict): return {k: _canon(v) for k, v in o.items() if k not in HEAVY | {'nodeName', 'appName', 'iconName', 'iconColor', 'fieldName', 'fieldValueName', 'controlName', 'filedValue', 'fullName', 'fullname', 'avatar', 'desc', 'advancedSetting', 'lastModifiedDate'} and v not in (None, '', [], {}, False, 0)}
    if isinstance(o, list): return [_canon(x) for x in o]
    return o


def _keys(a, b, path=''):
    """the places where a and b differ, short"""
    if type(a) != type(b): return [f'{path}: {str(a)[:70]} -> {str(b)[:70]}']
    if isinstance(a, dict): return [x for k in sorted(set(a) | set(b)) for x in (_keys(a[k], b[k], f'{path}.{k}') if k in a and k in b else [f'{path}.{k}: {"gone" if k in a else "new"} {str(a.get(k, b.get(k)))[:90]}'])]
    if isinstance(a, list):
        if len(a) != len(b): return [f'{path}: {len(a)} -> {len(b)} entries']
        return [x for i, (p, q) in enumerate(zip(a, b)) for x in _keys(p, q, f'{path}[{i}]')]
    return [] if a == b else [f'{path}: {str(a)[:120]!r} -> {str(b)[:120]!r}']


def wf_info(wid):
    i = _wf.get_publish_info(s, wid); h = _wf.get_version_history(s, wid, 1, 4) or []
    pub = [v for v in h if v['id'] != wid]
    return dict(name=i['name'], on=i['enabled'], status=i['publishStatus'], last=i['lastPublishDate'], by=(pub[0]['publisher'] or {}).get('fullName') if pub else '', version=pub[0]['id'] if pub else '', start=i.get('startAppId'))


class Flow:
    def __init__(self, wid, finding, lane, force=False, quiet=QUIET_MIN):
        self.wid, self.finding, self.lane, self.added, self.replaced = wid, finding, lane, set(), set()
        lock(wid, finding, lane); i = self.info = wf_info(wid)
        try:
            if i['status'] != 2: raise Stop(f"{i['name']}: publishStatus {i['status']}, somebody has changes that are not published. Leave it and come back later")
            age = (now().replace(tzinfo=None) - datetime.datetime.strptime(i['last'], '%Y-%m-%d %H:%M:%S')).total_seconds() / 60 if i['last'] else 1e9
            if i['by'] != ME and age < quiet and not force: raise Stop(f"{i['name']}: {i['by']} published it {age:.0f} min ago ({i['last']}). Look whether the fault is still there; come back when {quiet} min have passed")
            self._read(); self.before = copy.deepcopy(self.det); self.order = list(self.nodes)
            self.backup = f"{FIX}/backup/{wid}.{now():%d%H%M%S}.json"
            json.dump(dict(info=i, nodes=self.raw, details=self.det), open(self.backup, 'w'), ensure_ascii=False)
            say(f"{i['name']} [{'on' if i['on'] else 'OFF'}] live since {i['last']} by {i['by']}, version {i['version']}; {len(self.nodes)} steps, backup {os.path.basename(self.backup)}")
        except Exception: unlock(wid); raise

    def _read(self):
        self.raw = _fn.get_nodes(s, self.wid); rows = [r for r in _fn.summarize_flow_nodes(self.raw, self.wid)['nodes'] if not r.get('detached')]
        self.rows = rows; self.nodes = {r['id']: r for r in rows}
        def one(r):
            for k in range(4):
                try:
                    d = _fn.get_node_detail(s, self.wid, r['id'], r['type']); d = d.get('data', d) if isinstance(d, dict) else d
                    return r['id'], _clean(d if isinstance(d, dict) else {})
                except Exception as e: err = e; time.sleep(.5 * (k + 1))
            raise Stop(f"step {r['name']} cannot be read: {err}")
        with cf.ThreadPoolExecutor(6) as ex: self.det = dict(ex.map(one, rows))

    def id(self, x):
        if x in self.nodes: return x
        l = [i for i, r in self.nodes.items() if r['name'] == x] or [i for i, r in self.nodes.items() if x.lower() in (r['name'] or '').lower()]
        if len(l) != 1: raise Stop(f'{len(l)} steps are called {x!r}: ' + ', '.join(f"{self.nodes[i]['name']}={i}" for i in l[:8]))
        return l[0]

    def show(self):
        for r in self.rows: say('  ' * r['depth'] + f"- {r['name']} ({r['type_name']}{' ' + str(r['action']) if r.get('action') else ''}) {r['id']}")

    def d(self, x): return copy.deepcopy(self.det[self.id(x)])

    def code(self, x):
        c = self.det[self.id(x)].get('code') or ''
        try: return base64.b64decode(c).decode()
        except Exception: return c

    def set(self, x, change):
        nid = self.id(x); t = self.nodes[nid]['type']; old = self.det[nid]; new = copy.deepcopy(old)
        if t == CODE: new['code'] = self.code(nid)
        if callable(change): change(new)
        else: new.update(change)
        cfg = {k: v for k, v in new.items() if k not in ('name',)}
        if t == START: cfg = {'returns': [], **{k: v for k, v in new.items() if k in ('appId', 'appType', 'triggerId', 'assignFieldIds', 'operateCondition', 'returns', 'time', 'executeType', 'unit', 'number', 'executeTime', 'executeEndTime', 'interval', 'frequency', 'weekDays', 'endTime', 'repeatType', 'config', 'assignFieldId', 'assignFieldName', 'assignFieldType', 'hour', 'day')}}
        _fn.save_node(s, self.wid, nid, t, cfg, name=new.get('name') or self.nodes[nid]['name'])
        if new.get('name') and new['name'] != self.nodes[nid]['name']: _fn.update_node_name(s, self.wid, nid, new['name'])
        got = _fn.get_node_detail(s, self.wid, nid, t); got = _clean(got.get('data', got)); self.det[nid] = got; self.nodes[nid]['name'] = got.get('name') or self.nodes[nid]['name']
        say(f"  {self.nodes[nid]['name']}:", *(_keys(_canon(self._dec(old, t)), _canon(self._dec(got, t)))[:14] or ['NOTHING CHANGED']), sep='\n     ')
        return got

    @staticmethod
    def _dec(d, t):
        if t == CODE and d.get('code'):
            d = dict(d)
            try: d['code'] = base64.b64decode(d['code']).decode().split('\n')
            except Exception: pass
        return d

    def results(self, x, inputs=None):
        """define the results of a code step again by running its own stored code (blank inputs, or {name: value})"""
        nid = self.id(x); d = _fn.get_node_detail(s, self.wid, nid, CODE); d = d.get('data', d); v = inputs or {}
        r = _fn.test_code(s, self.wid, nid, d['code'], [{'name': i['name'], 'value': v.get(i['name'], ''), 'type': i.get('type')} for i in d.get('inputDatas') or []], action_id=d.get('actionId') or '102')
        d = _fn.get_node_detail(s, self.wid, nid, CODE); d = d.get('data', d); say('  results now:', [c['controlId'] for c in d.get('controls') or []]); return r

    def add(self, after, typ, name, cfg=None, action='', ws='', extra=None):
        r = _fn.add_node(s, self.wid, typ, self.id(after), name=name, action_id=action, app_id=ws, extra=extra); had = set(self.nodes); self._read()
        fresh = [i for i in self.nodes if i not in had]; self.added |= set(fresh); say('  added', [(self.nodes[i]['name'], self.nodes[i]['type_name'], i) for i in fresh])
        nid = next((i for i in fresh if self.nodes[i]['type'] == typ), None)
        if cfg and nid: self.set(nid, cfg)
        return nid

    def remove(self, x, replaced=False):
        nid = self.id(x)
        if nid not in self.added and not replaced: raise Stop('that step was there before: remove it only when another step does its work now (replaced=True), and make sure no later step reads it')
        blob = json.dumps({i: d for i, d in self.det.items() if i != nid})
        if nid in blob: raise Stop('another step still reads this one: ' + ', '.join(self.nodes[i]['name'] for i, d in self.det.items() if i != nid and nid in json.dumps(d)))
        _fn.delete_node(s, self.wid, nid); self.replaced.add(self.nodes[nid]['name']); self._read(); say('  removed', nid)

    def diff(self, quiet=False):
        self._read(); names = {}
        b, a = self.before, self.det; out = {}
        for i in a:
            if i not in b: out[self.nodes[i]['name']] = ['new step']
            else:
                k = _keys(_canon(self._dec(b[i], self.nodes[i]['type'])), _canon(self._dec(a[i], self.nodes[i]['type'])))
                if k: out[self.nodes[i]['name']] = k
        for i in b:
            if i not in a: out[b[i].get('name') or i] = ['step gone']
        if not quiet:
            for n, k in out.items(): say(f'  {n}:', *k[:12], sep='\n     ')
            if not out: say('  no difference from the backup')
        return out

    def check(self):
        r = subprocess.run(['hap', '--profile', 'nocoly', 'workflow', 'validate', self.wid, '-a', APP], capture_output=True, text=True); t = (r.stdout + r.stderr).strip()
        return r.returncode == 0, t

    def publish(self, may_differ, what, enable=None):
        d = self.diff(quiet=True); allowed = [m.lower() for m in may_differ]
        bad = [n for n in d if not any(m in (n or '').lower() for m in allowed)]
        if not d: self.drop(); raise Stop('nothing differs from the backup: nothing to publish')
        if bad: raise Stop(f'these steps differ too and were not named: {bad}\n' + '\n'.join(f'{n}: {d[n][:4]}' for n in bad) + '\nput them right, or f.drop()')
        i = wf_info(self.wid)
        if i['version'] != self.info['version']: raise Stop(f"{i['by']} published another version at {i['last']} while you worked: f.drop(), then start again from the new version")
        ok, t = self.check()
        if not ok: raise Stop('it cannot be published: ' + t[:700])
        import coderefs; miss = coderefs.broken(self.wid)[1]
        if miss: raise Stop('a later step reads a result that a code step no longer defines: ' + '; '.join(f'{x[0]} > {x[2]} read by {x[3]}' for x in miss) + '. Run f.results(<code step>) with code that gives every result, then publish')
        r = _wf.publish(s, self.wid, True if (self.info['on'] or enable) else True)
        if not (r or {}).get('isPublish'): raise Stop('publishing was refused: ' + json.dumps(r, ensure_ascii=False)[:700])
        if not self.info['on'] and not enable: _wf.publish(s, self.wid, False)
        n = wf_info(self.wid)
        if n['status'] != 2 or n['on'] != (self.info['on'] or bool(enable)): raise Stop(f'read back wrong: {n}')
        change_log(kind='workflow', id=self.wid, name=n['name'], finding=self.finding, lane=self.lane, steps=sorted(d), what=what, before=self.info['version'], before_by=self.info['by'], after=n['version'], backup=os.path.basename(self.backup))
        unlock(self.wid); say(f"published {n['name']} at {n['last']}, version {n['version']}; before it was {self.info['version']} (undo('{self.wid}','{self.info['version']}'))"); return n['version']

    def drop(self):
        if wf_info(self.wid)['status'] == 1: _wf.rollback_version(s, self.wid)
        unlock(self.wid); say('unpublished change thrown away:', wf_info(self.wid)['status'] == 2)


def undo(wid, version, lane='', why=''):
    lock(wid, 'undo', lane); b = wf_info(wid); _wf.rollback_version(s, wid, version); r = _wf.publish(s, wid, True)
    if not b['on']: _wf.publish(s, wid, False)
    n = wf_info(wid); change_log(kind='workflow', id=wid, name=n['name'], finding='undo', lane=lane, what=why, before=b['version'], after=n['version']); unlock(wid); say('undone:', n)


# ---- worksheets ----
_menu = {r['name']: r for r in json.load(open(f'{UAT}/snap/menu.json'))}
_menu.update({r['alias']: r for r in list(_menu.values()) if r.get('alias') and r['alias'] not in _menu})      # renamed on 25 Dec
def ws_id(name): return _menu[name]['id'] if name in _menu else name
def _rel_ids(ctrls):
    """a fixed default of a relation field comes back as the whole record; it must go back as the record id, or it is emptied"""
    out = []
    for c in ctrls:
        st = c.get('advancedSetting') or {}; raw = st.get('defsource')
        if c.get('type') == 29 and isinstance(raw, str) and '{' in raw:
            try: es = json.loads(raw)
            except ValueError: out.append(c); continue
            ch = False
            for e in es if isinstance(es, list) else []:
                v = e.get('staticValue') if isinstance(e, dict) else None
                if isinstance(v, str) and v.startswith('['):
                    try: items = json.loads(v)
                    except ValueError: continue
                    ids = []
                    for it in items:
                        if isinstance(it, str) and it.startswith('{'):
                            try: it = json.loads(it).get('rowid') or it; ch = True
                            except ValueError: pass
                        ids.append(it)
                    e['staticValue'] = json.dumps(ids)
            if ch: c = {**c, 'advancedSetting': {**st, 'defsource': json.dumps(es, ensure_ascii=False)}}
        out.append(c)
    return out
_SIG_DROP = {'relationControls', 'sourceControl', 'lastEditTime', 'value', 'disabled', 'checked', 'viewId', 'encryId', 'defaultMen', 'controlParams'}
def _sig(c): return {k: v for k, v in c.items() if k not in _SIG_DROP and v not in (None, '', [], {}, False)}


def _plain_ids(o):
    """a condition on a person comes back as {"id": "user-self", "name": …} and must go back as the plain id, or HAP wraps it once more and it matches nobody (26 Dec: My Tasks, My Activities)"""
    if isinstance(o, dict):
        if o.get('dataType') in (26, 27, 48) and isinstance(o.get('values'), list):
            l = []
            for a in o['values']:
                while isinstance(a, str) and a.startswith('{'):
                    try: i = json.loads(a).get('id')
                    except ValueError: break
                    if not i: break
                    a = i
                l.append(a)
            o['values'] = l
        for v in o.values(): _plain_ids(v)
    elif isinstance(o, list):
        for v in o: _plain_ids(v)
    return o


class Sheet:
    def __init__(self, name, finding='', lane=''):
        self.name, self.id, self.finding, self.lane = name, ws_id(name), finding, lane; self.load()

    def load(self):
        r = s.api_call('Worksheet', 'GetWorksheetControls', {'worksheetId': self.id, 'getRelationSearch': True, 'resultType': 3}); d = r.get('data', r); self.controls, self.version = d['controls'], d['version']

    def c(self, name):
        l = [c for c in self.controls if c['controlId'] == name or c['controlName'] == name]
        if len(l) != 1: raise Stop(f'{len(l)} fields called {name!r} on {self.name}: ' + ', '.join(f"{c['controlName']}={c['controlId']}" for c in self.controls if str(name).lower() in c['controlName'].lower())[:600])
        return l[0]

    def _backup(self, kind, data):
        p = f"{FIX}/backup/{self.id}.{kind}.{now():%d%H%M%S}.json"; json.dump(data, open(p, 'w'), ensure_ascii=False); return os.path.basename(p)

    def change(self, changes, what):
        lock(self.id, self.finding, self.lane)
        try:
            self.load(); b = self._backup('fields', self.controls); before = {c['controlId']: _sig(c) for c in self.controls}; ids = []
            ctrls = copy.deepcopy(self.controls); by = {self.c(n)['controlId']: ch for n, ch in changes.items()}
            for c in ctrls:
                if c['controlId'] in by:
                    ch = by[c['controlId']]; ids.append(c['controlId'])
                    if callable(ch): ch(c)
                    else:
                        adv = ch.pop('advancedSetting', None) if isinstance(ch, dict) else None; c.update(ch)
                        if adv: c['advancedSetting'] = {**(c.get('advancedSetting') or {}), **adv}
            r = _ws.save_controls(s, self.id, _rel_ids(ctrls), version=self.version)
            if isinstance(r, dict) and r.get('code') not in (None, 1): raise Stop('refused, somebody saved in between: ' + json.dumps(r, ensure_ascii=False)[:300])
            self.load(); after = {c['controlId']: _sig(c) for c in self.controls}
            diff = {i: _keys(before.get(i, {}), after.get(i, {})) for i in set(before) | set(after) if before.get(i) != after.get(i)}
            for i, k in diff.items(): say(f"  {'' if i in ids else 'NOT MEANT: '}{(after.get(i) or before.get(i))['controlName']}:", *k[:8], sep='\n     ')
            extra = [i for i in diff if i not in ids]
            change_log(kind='fields', id=self.id, name=self.name, finding=self.finding, lane=self.lane, steps=[self.c(i)['controlName'] for i in ids], what=what, backup=b, not_meant=extra)
            if extra: raise Stop(f'the save also changed {len(extra)} other field(s), see above; backup {b}')
            if not diff: say('  NOTHING CHANGED')
        finally: unlock(self.id)

    def add(self, fields, what):
        lock(self.id, self.finding, self.lane)
        try:
            self.load(); b = self._backup('fields', self.controls); had = {c['controlId'] for c in self.controls}
            r = _ws.add_controls(s, self.id, [{k: v for k, v in c.items() if k != 'controlId'} for c in fields]); self.load()
            new = [(c['controlName'], c['controlId']) for c in self.controls if c['controlId'] not in had]; say('  new fields', new)
            change_log(kind='new fields', id=self.id, name=self.name, finding=self.finding, lane=self.lane, steps=[n for n, _ in new], what=what, backup=b)
            if len(new) != len(fields): raise Stop(f'{len(new)} fields came, {len(fields)} were sent: {json.dumps(r, ensure_ascii=False)[:300]}')
            return dict(new)
        finally: unlock(self.id)

    def rules(self): r = s.api_call('Worksheet', 'GetControlRules', {'worksheetId': self.id, 'type': 1}); return r.get('data', r) if isinstance(r, dict) else r
    def rule(self, name):
        l = [r for r in self.rules() if r['ruleId'] == name or r['name'] == name] or [r for r in self.rules() if str(name).lower() in r['name'].lower()]
        if len(l) != 1: raise Stop(f'{len(l)} rules match {name!r}: ' + '; '.join(f"{r['name']}={r['ruleId']}" for r in l[:10]))
        return l[0]

    def save_rule(self, rule, what):
        lock(self.id, self.finding, self.lane)
        try:
            old = {r['ruleId']: r for r in self.rules()}; b = self._backup('rules', list(old.values())); rid = rule.get('ruleId') or ''
            _ws.save_control_rule(s, self.id, rule_id=rid, name=rule['name'], rule_type=rule['type'], check_type=rule.get('checkType', 0), hint_type=rule.get('hintType', 0), filters=rule['filters'], rule_items=rule['ruleItems'], disabled=bool(rule.get('disabled')))
            new = {r['ruleId']: r for r in self.rules()}; ch = [i for i in set(old) | set(new) if json.dumps(old.get(i), sort_keys=True) != json.dumps(new.get(i), sort_keys=True)]
            for i in ch: say(f"  rule {(new.get(i) or old.get(i))['name']} {i}:", *(_keys(old[i], new[i]) if i in old and i in new else ['new' if i in new else 'GONE']), sep='\n     ')
            change_log(kind='rule', id=self.id, name=self.name, finding=self.finding, lane=self.lane, steps=[rule['name']], what=what, backup=b)
            if len(ch) != 1: raise Stop(f'{len(ch)} rules differ, one was meant; backup {b}')
            return ch[0]
        finally: unlock(self.id)

    def info(self): return s.api_call('Worksheet', 'GetWorksheetInfo', {'worksheetId': self.id, 'getTemplate': False, 'getViews': True, 'getRules': False, 'getSwitchPermit': True, 'appId': APP})
    def views(self): i = self.info(); return (i.get('data', i) or {}).get('views') or []
    def view(self, name):
        l = [v for v in self.views() if v['viewId'] == name or v['name'] == name]
        if len(l) != 1: raise Stop(f'{len(l)} views called {name!r}: ' + ', '.join(v['name'] for v in self.views()))
        d = s.api_call('Worksheet', 'GetWorksheetViewById', {'worksheetId': self.id, 'viewId': l[0]['viewId'], 'appId': APP}); d = d.get('data', d) if isinstance(d, dict) else d
        return d if isinstance(d, dict) and d.get('viewId') else l[0]
    def save_view(self, view, attrs, what):
        """attrs: the attributes that are saved, e.g. ['filters'], ['sortCid','moreSort'], ['fastFilters'], ['advancedSetting'] (then also editAdKeys in view)"""
        lock(self.id, self.finding, self.lane)
        try:
            view = _plain_ids(copy.deepcopy(view)); old = self.view(view['viewId']); b = self._backup('view', old)
            s.api_call('Worksheet', 'SaveWorksheetView', {**{k: view[k] for k in set(attrs) | {'viewId', 'name', 'viewType'} | ({'editAdKeys'} if 'editAdKeys' in view else set()) if k in view}, 'appId': APP, 'worksheetId': self.id, 'editAttrs': attrs})
            new = self.view(view['viewId']); k = _keys({x: y for x, y in old.items() if x != 'controls'}, {x: y for x, y in new.items() if x != 'controls'}); say(f"  view {new['name']}:", *(k[:12] or ['NOTHING CHANGED']), sep='\n     ')
            change_log(kind='view', id=self.id, name=self.name, finding=self.finding, lane=self.lane, steps=[new['name']], what=what, backup=b)
        finally: unlock(self.id)
    def buttons(self): b = s.api_call('Worksheet', 'GetWorksheetBtns', {'worksheetId': self.id, 'appId': APP}); return b.get('data', b) if isinstance(b, dict) else b
    def button(self, name):
        l = [b for b in self.buttons() if b['btnId'] == name or b['name'] == name]
        if len(l) != 1: raise Stop(f'{len(l)} buttons called {name!r}: ' + ', '.join(b['name'] for b in self.buttons()))
        return l[0]


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['locks']: [say(x, open(f'{FIX}/locks/{x}/who').read()) for x in os.listdir(f'{FIX}/locks')]
    elif a[:1] == ['info']: say(wf_info(a[1]))
    elif a[:1] == ['unlock']: unlock(a[1])
    else: say(__doc__)
