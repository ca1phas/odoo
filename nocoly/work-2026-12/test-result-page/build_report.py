#!/usr/bin/env python3
"""Result page of the EMS user-flow test.

  python3 build_report.py              read the test files, build site/, print the counts
  python3 build_report.py --todo [k]   write todo.txt: English texts without a current Chinese one (of module k)
  python3 build_report.py --add FILE   put the Chinese texts of FILE (same form as todo.txt) into zh.json, then build

Reads ../uat only. A half-written file is read again for five seconds; then the run stops and names it.
"""
import collections, hashlib, json, re, shutil, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
UAT, SITE, ZH, SEEN = HERE.parent / 'uat', HERE / 'site', HERE / 'zh.json', HERE / 'todo.json'
BRAND = Path('/home/user/mingdaocom/mingdao-brand-skill/assets/common/fonts/nocoly')
sys.path.insert(0, str(HERE / '.lib'))  # brotli, for woff2 (pip install --target .lib brotli)

LANES = {'crm': ['crm'], 'sales': ['sales', 'salesb'], 'pos': ['pos'], 'purchase': ['purchase'],
         'wms': ['wms', 'wmsb', 'wmsc', 'wmsd', 'wmsz'], 'mrp': ['mrp', 'mrpb'], 'service': ['service'],
         'finance': ['finance', 'finb'], 'hr': ['hr'], 'project': ['project'], 'master': ['master']}
VERDICTS, KINDS = ('satisfied', 'partly', 'bug'), ('bug', 'gap')
NOW = ('satisfied', 'repaired', 'partly', 'bug', 'open')
RESULTS = ('pass', 'fail', 'blocked', 'skip')
CHECKS = ('confirmed', 'not_confirmed', 'fixed_meanwhile', 'by_design', 'cannot_test')
DROPPED = ('not_confirmed', 'by_design')
CAUSES = ('yes', 'no', 'unclear')
# one-letter names of the texts in todo.txt
KEY = {'name': 'n', 'goal': 'g', 'why': 'w', 'title': 't', 'happens': 'h', 'should': 's', 'effect': 'e',
       'seen': 'c', 'item': 'i', 'reason': 'y'}


def stop(msg):
    sys.exit(f'STOP: {msg}')


def read(path, parse=json.loads, tries=20, wait=0.25):
    for _ in range(tries):
        try:
            return parse(path.read_text('utf-8'))
        except ValueError as e:  # broken JSON or a cut character: somebody is writing
            err = e
            time.sleep(wait)
        except FileNotFoundError:
            stop(f'{path} is missing')
    stop(f'{path} is still broken after {tries * wait:.0f} s: {err}')


def lines(text):
    return [json.loads(l) for l in text.splitlines() if l.strip()]


def number(i):
    return int(re.search(r'(\d+)$', i).group(1))


def load():
    """All test files, lanes merged into their module."""
    mods = read(UAT / 'modules.json')['modules']
    if list(mods) != list(LANES):
        stop(f'modules.json lists {list(mods)}, expected {list(LANES)}')
    D = {}
    for m, lanes in LANES.items():
        flows, rest, logs, verdicts, finds, checks = [], [], {}, {}, [], {}
        for k in lanes:
            f = read(UAT / 'flows' / f'{k}.json')
            flows += f['flows']
            rest += f.get('not_covered') or []
            for r in read(UAT / 'results' / f'{k}.jsonl', lines):
                if r['result'] not in RESULTS:
                    stop(f"results/{k}.jsonl: {r['flow']} step {r['no']} has the result {r['result']!r}")
                L, n = logs.setdefault(r['flow'], {}), str(r['no'])
                if n not in L or L[n]['lane'] == k or r['at'] >= L[n]['at']:
                    L[n] = dict(r, lane=k)  # the last line of a step counts; between two lanes the later one
            v = read(UAT / 'verdicts' / f'{k}.json')
            for x in v['flows']:
                if x['verdict'] not in VERDICTS:
                    stop(f"verdicts/{k}.json: {x['id']} has the verdict {x['verdict']!r}")
                verdicts[x['id']] = x
            finds += v['findings']
            p = UAT / 'recheck' / f'{k}.json'
            if p.exists():
                for c in read(p)['checks']:
                    if c['result'] not in CHECKS:
                        stop(f"recheck/{k}.json: {c['id']} has the result {c['result']!r}")
                    if c.get('cause_ok') not in CAUSES + (None, ''):
                        stop(f"recheck/{k}.json: {c['id']} has cause_ok {c['cause_ok']!r}")
                    checks[c['id']] = c
        flows.sort(key=lambda x: number(x['id']))
        finds.sort(key=lambda x: number(x['id']))
        ids = {x['id'] for x in flows}
        for what, bad in (('flow id twice', [i for i, n in collections.Counter(x['id'] for x in flows).items() if n > 1]),
                          ('finding id twice', [i for i, n in collections.Counter(x['id'] for x in finds).items() if n > 1]),
                          ('results of an unknown flow', set(logs) - ids), ('verdict of an unknown flow', set(verdicts) - ids),
                          ('finding of an unknown flow', {x['id'] for x in finds if x['flow'] not in ids}),
                          ('finding of an unknown kind', {x['id'] for x in finds if x['kind'] not in KINDS}),
                          ('check of an unknown finding', set(checks) - {x['id'] for x in finds})):
            if bad:
                stop(f'{m}: {what}: {sorted(bad)}')
        D[m] = dict(info=mods[m], flows=flows, rest=rest, logs=logs, verdicts=verdicts, finds=finds, checks=checks)
    return D


# ---- Chinese texts -------------------------------------------------------------------------------------------------
def flat(v):
    return '\n'.join(map(str, v)) if isinstance(v, list) else str(v or '')


def mark(en):
    return hashlib.sha1(' '.join(en.split()).encode()).hexdigest()[:8]


def rest_id(m, x):
    return f"{m}-rest-{mark(x['item'])}"


def texts(D):
    """(module, id, field, English) of everything that is shown in Chinese."""
    for m, d in D.items():
        for f in d['flows']:
            yield m, f['id'], 'name', f['name']
            yield m, f['id'], 'goal', f['goal']
            if f['id'] in d['verdicts']:
                yield m, f['id'], 'why', flat(d['verdicts'][f['id']]['why'])
        for x in d['finds']:
            for k in ('title', 'happens', 'should', 'effect'):
                yield m, x['id'], k, flat(x[k])
            if x['id'] in d['checks'] and flat(d['checks'][x['id']].get('seen')).strip():
                yield m, x['id'], 'seen', flat(d['checks'][x['id']]['seen'])
        for x in d['rest']:
            yield m, rest_id(m, x), 'item', flat(x['item'])
            yield m, rest_id(m, x), 'reason', flat(x['why'])


class Chinese:
    """zh.json: {id: {field: Chinese, '_en': {field: mark of the English it was made from}}}"""

    def __init__(self):
        self.zh = json.loads(ZH.read_text('utf-8')) if ZH.exists() else {}
        self.open = []

    def get(self, i, field, en):
        z = self.zh.get(i, {})
        return z[field] if field in z and z['_en'].get(field) == mark(en) else None

    def show(self, i, field, en):
        """[text, 1 if it is still English]"""
        z = self.get(i, field, en)
        return [z, 0] if z is not None else [en, 1]

    def todo(self, D, only=None):
        return [(m, i, k, en) for m, i, k, en in texts(D) if (not only or m == only) and en.strip() and self.get(i, k, en) is None]

    def write_todo(self, D, only):
        out, last, seen = [], None, json.loads(SEEN.read_text()) if SEEN.exists() else {}
        T = self.todo(D, only)
        for m, i, k, en in T:
            if i != last:
                out.append(f'@{i}')
                last = i
            old = ' (changed)' if k in self.zh.get(i, {}) else ''
            out.append(f"{KEY[k]}{old} {' '.join(en.split())}")
            seen.setdefault(i, {})[k] = mark(en)
        (HERE / 'todo.txt').write_text('\n'.join(out) + '\n', 'utf-8')
        SEEN.write_text(json.dumps(seen))
        print(f'{len(T)} texts written to {HERE}/todo.txt')

    def add(self, path):
        """Marks each text with the English that todo.txt showed, so a text changed since then stays open."""
        seen, back, i, n = json.loads(SEEN.read_text()), {v: k for k, v in KEY.items()}, None, 0
        for no, l in enumerate(Path(path).read_text('utf-8').splitlines(), 1):
            if not l.strip():
                continue
            if l[0] == '@':
                i = l[1:].strip()
                if i not in seen:
                    stop(f'{path}:{no}: {i} was never in todo.txt')
                continue
            k, t = back.get(l[0]), l[2:].strip()
            if not k or l[1:2] != ' ' or not t or k not in seen[i]:
                stop(f'{path}:{no}: not a text of {i}: {l[:60]}')
            z = self.zh.setdefault(i, {'_en': {}})
            z[k], z['_en'][k] = t, seen[i][k]
            n += 1
        ZH.write_text(json.dumps(self.zh, ensure_ascii=False, indent=0, sort_keys=True), 'utf-8')
        print(f'{n} Chinese texts added')


# ---- the page ------------------------------------------------------------------------------------------------------
MODULES = {  # name on the page, what the module covers
    'crm': ('CRM', '从第一次询价到成交或丢单：商机、销售团队、活动和会议、活动方案、预测，以及两个管道页面。'),
    'sales': ('销售', '报价单、订单、价格表、折扣、组合、运费、改单、取消、退货，以及四个销售页面。'),
    'pos': ('收银', '开店、收银台、收款、退货、关店，以及怎样记到账里。'),
    'purchase': ('采购', '询价单、采购订单、供应商价格、收货后开账单、对账、退货，以及采购仪表板。'),
    'wms': ('仓库', '收货、交货、调拨、包装、批次和序列号、盘点、报废、补货、到岸成本、条码，以及库存价值。'),
    'mrp': ('生产', '物料清单、制造订单、工单、欠货单、拆解、套件、批次，以及做一张到底花多少钱。'),
    'service': ('服务和资产', '维修、设备保养和车队。'),
    'finance': ('财务', '发票、账单、付款、银行对账、税、总账、报表，以及送出以前的电子发票。'),
    'hr': ('人事', '员工、合同、休假、招聘和报销。'),
    'project': ('项目', '项目、任务、里程碑、工时、按工时或里程碑开票，以及利润。'),
    'master': ('基础资料', '联系人、公司、产品、款式、单位、菜单和角色权限。'),
}


FIXES = HERE / 'fixes.json'  # written by make_fixes.py from the logs of the repairs


def state_of(i, seen={}):
    """what became of a finding: s state, z Chinese words, l what is left (English), a when, k the second test"""
    if not seen and FIXES.exists():
        seen.update(json.loads(FIXES.read_text('utf-8')))
    f = seen.get(i)
    return dict(s=f['s'], z=f['zh'], l=f.get('leftzh') or f['left'], a=f['at'], k=f['check'], **({'w': f['liwei']} if f.get('liwei') else {})) if f else None


def flow_now(verdict, own, steps, checks):
    """how a flow stands after the repairs: satisfied from the start, repaired (every finding of it is done), partly, bug, open"""
    if verdict in ('satisfied', 'open'):
        return verdict
    ids = [i for i in own if checks.get(i, {}).get('result') not in DROPPED]
    st = [(state_of(i) or {}).get('s') or ('colleague' if checks.get(i, {}).get('result') == 'fixed_meanwhile' else 'open') for i in ids]
    if all(s in ('done', 'colleague') for s in st) and not any(s[5] in ('blocked', 'skip') for s in steps) and (ids or not any(s[5] == 'fail' for s in steps)):
        return 'repaired'  # with no finding of its own: every step that was left passes by now
    return verdict if 'open' in st else 'partly'


def owners(t, finds=()):
    see = re.match(r'see ([A-Z]+-[BG]\d+)', t)  # "see FIN-B11": the owner of that finding
    if see:
        t = next((x['owner'] for x in finds if x['id'] == see.group(1)), t)
    names = [n for n in ('Travis', 'Casimir', 'Teh Li Wei') if n in t] + (['platform'] if 'platform' in t.lower() else [])
    return names if names and not t.lower().startswith('not ') else ['?']


def build(D, zh):
    def T(i, field, en):
        t, english = zh.show(i, field, flat(en))
        return {'en': t} if english else t
    checks = {i: c for d in D.values() for i, c in d['checks'].items()}
    known = {x['id'] for d in D.values() for x in d['finds']}
    dropped = {i for i, c in checks.items() if c['result'] in DROPPED}
    mods, flows, finds, rest, decide, odd = [], [], [], [], [], []
    for m, d in D.items():
        info, V, S, Z = d['info'], collections.Counter(), collections.Counter(), collections.Counter()
        for f in d['flows']:
            i, v, logs = f['id'], d['verdicts'].get(f['id']), dict(d['logs'].get(f['id'], {}))
            verdict = v['verdict'] if v else 'open'
            V[verdict] += 1
            steps, done = [], 0
            for s in f['steps']:
                r = logs.pop(str(s['no']), {})
                done += bool(r)
                S[r.get('result', '')] += 1
                steps.append([s['no'], s['do'], s['where'], s['expect'], s['type'], r.get('result', ''), r.get('seen', ''), r.get('note', '')])
            for no, r in logs.items():  # done beside the plan
                steps.append([no, r['action'], '', r['expected'], '', r['result'], r['seen'], r['note']])
            steps.sort(key=lambda s: (int(re.match(r'\d+', str(s[0])).group()), str(s[0])))
            own = [x['id'] for x in d['finds'] if x['flow'] == i]
            named = [x for x in dict.fromkeys(re.findall(r'\b[A-Z]+-[BG]\d+\b', flat(v['why']) if v else '')) if x in known and x not in own]
            flows.append(dict(id=i, m=m, n=T(i, 'name', f['name']), g=T(i, 'goal', f['goal']), w=T(i, 'why', v['why']) if v else '',
                              who=f['who'], k=f['kind'], v=verdict, z=flow_now(verdict, own + named, steps, checks), done=done, st=steps, f=own, o=named, rec=v['records'] if v else []))
            Z[flows[-1]['z']] += 1
            if verdict in ('partly', 'bug') and own + named and set(own + named) <= dropped:
                decide.append(f"{i} ({verdict}): {', '.join(own + named)}")
            if v:
                missing = [str(s[0]) for s in steps if not s[5]]
                wrong = [str(s[0]) for s in steps if s[5] == 'fail']
                if missing:
                    odd.append(f"{i} ({verdict}) has no log line for step {', '.join(missing)}")
                stuck = [str(s[0]) for s in steps if s[5] in ('fail', 'blocked')]
                if verdict == 'satisfied' and stuck + own:
                    odd.append(f"{i} is satisfied, but the log or its findings say otherwise: {', '.join(['step ' + x for x in stuck] + own)}")
                if verdict != 'satisfied' and not own + named and not wrong and not any(s[5] in ('blocked', 'skip') for s in steps):
                    odd.append(f'{i} ({verdict}) has no finding, failed or blocked step')
        K = collections.Counter()
        for x in d['finds']:
            c = checks.get(x['id'], {})
            K['off' if x['id'] in dropped else x['kind']] += 1
            finds.append(dict(id=x['id'], m=m, f=x['flow'], n=x['step'], k=x['kind'], t=T(x['id'], 'title', x['title']),
                              h=T(x['id'], 'happens', x['happens']), s=T(x['id'], 'should', x['should']), e=T(x['id'], 'effect', x['effect']),
                              r=x['repeat'], y=x['cause'], w=x['where'], who=x['owner'], own=owners(x['owner'], d['finds']), ev=x['evidence'],
                              c=c.get('result', ''), cok=c.get('cause_ok') or '', cz=T(x['id'], 'seen', c['seen']) if c.get('seen') else '',
                              fx=state_of(x['id'])))
        for x in d['rest']:
            rest.append(dict(m=m, i=T(rest_id(m, x), 'item', x['item']), y=T(rest_id(m, x), 'reason', x['why'])))
        n = sum(S.values())
        name, say = MODULES[m]
        mods.append(dict(id=m, n=name, en=info['name'], cls=info['cls'].split(' - ')[0], say=say, ws=info['worksheets'], pages=info['pages'], buttons=info['buttons'],
                         rules=info['rules'], wf=info['workflows'], on=info['workflows_on'], flows=len(d['flows']), v={k: V[k] for k in VERDICTS + ('open',)}, z={k: Z[k] for k in NOW},
                         steps=n, done=n - S[''], s=dict(S), bug=K['bug'], gap=K['gap'], off=K['off']))
    add = lambda k: sum(x[k] for x in mods)
    total = dict(flows=add('flows'), steps=add('steps'), done=add('done'), bug=add('bug'), gap=add('gap'), off=add('off'),
                 fixed=sum(c['result'] == 'fixed_meanwhile' for c in checks.values()),
                 v={k: sum(x['v'][k] for x in mods) for k in VERDICTS + ('open',)}, z={k: sum(x['z'][k] for x in mods) for k in NOW})
    now = time.strftime('%Y-%m-%d %H:%M', time.gmtime(time.time() + 8 * 3600))
    line = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    out = '{"read":%s,\n"all":%s' % (line(now), line(total))
    # tested on the night of 25 December, with Travis's word: e-invoices in LHDN's Pre-Production system, the receipt of the till
    done = {'Invoice、Create Invoices、Consolidate Orders、Send Receipt（这些按钮，只打开窗口）': 'Create Invoices、Consolidate Orders（这两个按钮，只打开窗口）'}
    ran = ('POS - Invoice one order、', 'Point of Sale - Send Receipt、', 'POS Sub - Invoice the group this order leads、', 'POS Sub - The lines of one till order on its invoice、', 'POS Sub - The payments of one till order on its invoice、', 'POS Sub - One till line on its invoice、', 'POS Sub - One payment of a till order on its invoice、', 'POS Sub - One order follows its e-invoices、')
    for x in rest:
        if x['m'] == 'pos' and x['i'] in done:
            x['i'], x['y'] = done[x['i']], '它们会为多张订单开发票并送到 MyInvois。单张订单的 Invoice 和 Send Receipt 已经在 25 日晚上真的按过（POS-17）。'
        elif x['m'] == 'pos' and str(x['i']).startswith('POS - Invoice one order、POS - Create Invoices'):
            for name in ran:
                x['i'] = x['i'].replace(name, '', 1)
            x['y'] = '只有一次为多张收银订单开发票、合并开票，或客人自己要求电子发票时才会启动。单张订单的已经在 25 日晚上试过（POS-17）。'
        elif str(x['i']).startswith('送到 LHDN：Send To MyInvois'):
            x['i'], x['y'] = 'MyInvois: Document Synchronization（自动化）', '定时流程，不能手动运行。发票上的六个 MyInvois 按钮已经在 25 日晚上用 LHDN 的 Pre-Production 系统试过（FIN-22）。'
    for k, l in (('modules', mods), ('flows', flows), ('finds', finds), ('rest', rest)):
        out += ',\n"%s":[\n%s\n]' % (k, ',\n'.join(map(line, l)))
    (SITE / 'data.json').write_text(out + '}\n', 'utf-8')
    return mods, total, decide, odd


def fonts():
    """hans.woff2 holds the characters of the page, no more; it is only made again when one is missing."""
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    out, src = SITE / 'fonts', BRAND / 'NotoSansSC-VF.ttf'
    if not src.exists():
        stop(f'{src} is missing')
    out.mkdir(parents=True, exist_ok=True)
    if not (out / 'inter.woff2').exists():
        shutil.copy(BRAND / 'InterVariable.woff2', out / 'inter.woff2')
    for n in ('Inter', 'Noto-Sans-CJK'):
        shutil.copy(BRAND / f'LICENSE-{n}.txt', out)
    want = {ord(c) for f in ('index.html', 'app.js', 'data.json') for c in (SITE / f).read_text('utf-8')} | set(range(32, 127))
    want -= {10, 13, 9}
    inter = set(TTFont(out / 'inter.woff2').getBestCmap())
    han = out / 'hans.woff2'
    have = set(TTFont(han).getBestCmap()) if han.exists() else set()
    lost, made = want - have - inter, 'kept'
    if (want - have) and (not have or (want - have) & set(TTFont(src, lazy=True).getBestCmap())):
        opt = subset.Options()
        opt.flavor, opt.hinting, opt.name_IDs = 'woff2', False, ['*']
        font = subset.load_font(str(src), opt)
        cut = subset.Subsetter(opt)
        cut.populate(unicodes=want)
        cut.subset(font)
        font = instancer.instantiateVariableFont(font, {'wght': (400, 700)})
        for r in font['name'].names:  # a changed font may not keep its name (SIL OFL)
            if r.nameID in (1, 3, 4, 16):
                r.string = 'EMS Hans'
            elif r.nameID == 6:
                r.string = 'EMSHans'
        font.flavor = 'woff2'
        font.save(str(han))
        have = set(font.getBestCmap())
        lost, made = want - have - inter, 'made again'
    print(f"font {made}: {len(have)} characters, {han.stat().st_size // 1024} KB" + (f"; in neither font: {' '.join(f'{chr(c)} U+{c:04X}' for c in sorted(lost))}" if lost else ''))


def report(D, zh, mods, total, decide, odd):
    print(f"\n{'module':9} {'flows':>5} {'sat':>4} {'part':>4} {'bug':>4} {'open':>4} | {'steps':>9} | {'bugs':>4} {'gaps':>4} {'off':>4} {'unchecked':>9}")
    unchecked = lambda ds: sum(x['id'] not in d['checks'] for d in ds for x in d['finds'])
    row = lambda n, x, u: print(f"{n:9} {x['flows']:5} {x['v']['satisfied']:4} {x['v']['partly']:4} {x['v']['bug']:4} {x['v']['open']:4} | {x['done']:4}/{x['steps']:<4} | {x['bug']:4} {x['gap']:4} {x['off']:4} {u:9}")
    for x in mods:
        row(x['id'], x, unchecked([D[x['id']]]))
    row('all', total, unchecked(D.values()))
    lanes = [k for l in LANES.values() for k in l]
    other = [f'{q.parent.name}/{q.name}' for f in ('flows', 'results', 'verdicts', 'recheck') for q in sorted((UAT / f).glob('*')) if q.stem not in lanes]
    print('files left out:', ', '.join(other) or 'none')
    T = zh.todo(D)
    print(f"\nstill in English: {len(T)} texts" + (f" of {', '.join(dict.fromkeys(i for _, i, _, _ in T))}  (--todo writes them to todo.txt)" if T else ''))
    print(f'flows to decide, all their findings fell away: {len(decide)}', *decide, sep='\n  ')
    print(f'odd in the data: {len(odd)}', *odd, sep='\n  ')


if __name__ == '__main__':
    D, zh = load(), Chinese()
    if '--todo' in sys.argv:
        a = sys.argv[sys.argv.index('--todo') + 1:]
        zh.write_todo(D, a[0] if a else None)
        sys.exit()
    if '--add' in sys.argv:
        zh.add(sys.argv[sys.argv.index('--add') + 1])
    res = build(D, zh)
    fonts()
    report(D, zh, *res)
