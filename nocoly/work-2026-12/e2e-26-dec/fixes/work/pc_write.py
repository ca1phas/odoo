"""gives the planned views their card fields and the card style 2, one view at a time; stops at the first difference that was not wanted.
   python3 fixes/work/pc_write.py [--test-undo] [--only <view name>] <worksheet or section>...      python3 fixes/work/pc_write.py undo <viewId>..."""
import sys, json, time, copy; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
from collections import Counter
LANE = 'extrar'; F = {'new': 'E2E-NEW-B31', 'keep': 'E2E-NEW-B30'}; DONE = f'{FIX}/work/pc_done.jsonl'
def get(ws, vid):
    d = s.api_call('Worksheet', 'GetWorksheetViewById', {'worksheetId': ws, 'viewId': vid, 'appId': APP}); d = d.get('data', d) if isinstance(d, dict) else d
    if not isinstance(d, dict) or d.get('viewId') != vid: raise Stop(f'the view {vid} could not be read: {str(d)[:200]}')
    return d
def send(ws, v, fields, adv):
    """only these: the card fields (None = not sent) and the named keys of the advanced settings"""
    b = {'appId': APP, 'worksheetId': ws, 'viewId': v['viewId'], 'name': v['name'], 'viewType': v['viewType'], 'advancedSetting': adv, 'editAdKeys': list(adv), 'editAttrs': ['advancedSetting'] + (['displayControls'] if fields is not None else [])}
    if fields is not None: b['displayControls'] = fields
    return s.api_call('Worksheet', 'SaveWorksheetView', b)
def flat(v): return {**{k: x for k, x in v.items() if k != 'advancedSetting'}, **{'adv.' + k: x for k, x in (v.get('advancedSetting') or {}).items()}}
def differs(a, b):
    a, b = flat(a), flat(b); return {k: (a.get(k), b.get(k)) for k in set(a) | set(b) if json.dumps(a.get(k), sort_keys=True) != json.dumps(b.get(k), sort_keys=True)}
def back(ws, name, vid, old):
    send(ws, old, old.get('displayControls') or [], {'appshowtype': (old.get('advancedSetting') or {}).get('appshowtype', '')}); d = differs(old, get(ws, vid)); d = {k: x for k, x in d.items() if not (x[0] in (None, '', []) and x[1] in (None, '', []))}
    say(f'  UNDONE {name} › {old["name"]}; still different from the copy: {str(d)[:300] if d else "nothing"}'); change_log(kind='view', id=ws, name=name, finding='undo', lane=LANE, steps=[old['name']], what='card fields taken back', backup=''); return d
def one(r, test=False):
    ws, vid = r['wsid'], r['viewId']; lock(ws, F[r['mode']], LANE)
    try:
        old = get(ws, vid)
        if (old.get('displayControls') or []) != r['old'] or (old.get('advancedSetting') or {}).get('appshowtype') != r['style']: say(f"  LEFT: {r['ws']} › {r['view']} was changed by somebody since the plan"); return 'left'
        p = f"{FIX}/backup/{ws}.view.{vid[-6:]}.{now():%d%H%M%S}.json"; json.dump(old, open(p, 'w'), ensure_ascii=False)
        fields = None if r['ids'] == r['old'] else r['ids']; tries = 2 if test else 1
        for i in range(tries):
            send(ws, old, fields, {'appshowtype': '2'}); new = get(ws, vid); d = differs(old, new); bad = {k: x for k, x in d.items() if k not in ('displayControls', 'adv.appshowtype')}
            ok = not bad and (new.get('displayControls') or []) == r['ids'] and (new.get('advancedSetting') or {}).get('appshowtype') == '2'
            if not ok:
                say(f"  NOT WANTED on {r['ws']} › {r['view']}:", {k: (str(x[0])[:140], str(x[1])[:140]) for k, x in (bad or d).items()}); back(ws, r['ws'], vid, old); raise Stop('stopped at the first difference that was not wanted')
            if test and i == 0:
                if back(ws, r['ws'], vid, old): raise Stop('the undo does not bring the view back')
        change_log(kind='view', id=ws, name=r['ws'], finding=F[r['mode']], lane=LANE, steps=[r['view']], what='card fields for the phone and the card style 2' if fields is not None else 'card style 2, which shows all card fields', backup=os.path.basename(p))
        with open(DONE, 'a') as h: h.write(json.dumps(dict(s=r['s'], ws=r['ws'], wsid=ws, view=r['view'], viewId=vid, mode=r['mode'], added=r['more'], fields=r['to'], backup=os.path.basename(p), at=stamp()), ensure_ascii=False) + '\n')
        return r['mode']
    finally: unlock(ws)
if __name__ == '__main__':
    a = sys.argv[1:]; test = '--test-undo' in a; a = [x for x in a if x != '--test-undo']; done = {json.loads(l)['viewId']: json.loads(l) for l in open(DONE)} if os.path.exists(DONE) else {}
    if a[:1] == ['undo']:
        for x in a[1:]: r = done[x]; back(r['wsid'], r['ws'], x, json.load(open(f"{FIX}/backup/{r['backup']}")))
        sys.exit()
    only = a.pop(a.index('--only') + 1) if '--only' in a else None; a = [x for x in a if x != '--only']; res = json.load(open(f'{FIX}/work/pc_plan.json')); t0 = time.time()
    todo = [r for r in res if (r['s'] in a or r['ws'] in a) and (not only or r['view'] == only) and r['viewId'] not in done and r['ids']]; n = Counter()
    try:
        for r in todo: n[(r['s'], one(r, test))] += 1
    except Stop as e: say('STOPPED:', e)
    say('written', dict(n), 'of', len(todo), f'in {time.time() - t0:.0f} s; only the name as column:', sum(1 for r in res if (r['s'] in a or r['ws'] in a) and not r['ids']))
