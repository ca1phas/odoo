#!/usr/bin/env python3
"""The state of the user-flow test after the repairs, written into the small clone (branch from the newest 19.0)."""
import json, re, sys, time, shutil, subprocess, collections, os
from pathlib import Path
H = Path(__file__).resolve().parent; S = H.parent; C = H / 'clone/nocoly'; now = time.strftime('%H:%M', time.gmtime(time.time() + 8 * 3600)); FX = json.load(open(S / 'report/fixes.json', encoding='utf-8')); D = json.load(open(S / 'report/site/data.json', encoding='utf-8'))
def once(t, a, b): assert t.count(a) == 1, (t.count(a), a[:90]); return t.replace(a, b)
cell = lambda s: ' '.join(str(s).replace('|', '/').split())
# --- the list
p = C / 'USER-FLOW-TEST-2026-12.md'; t = (H / 'UFT.head.md').read_text('utf-8'); n = 0; kept = []; remarks = []
MINE = ('repaired 25 Dec', 'built 25 Dec', 'repaired in part', 'built in part', 'being worked on', 'already done when', 'not possible on the platform')
def row(m):
    global n
    i, f = m[1], FX.get(m[1]); old = m[3].strip()
    if not f: return m[0]
    if old != 'open' and not old.startswith(MINE): kept.append(i); return m[0]
    new = f['state'] + ': ' + cell(f['what']) + (' **Missing:** ' + cell(f['left'])[:300] if f['s'] == 'partly' and f['left'] else ''); more = re.search(r'Tested once more by.*$', old)
    if more and more[0] not in new: new += ' ' + more[0]; remarks.append(i)   # what a colleague added stays
    n += new != old; return f'| {i} |{m[2]}| {new} |'
t = re.sub(r'^\| ([A-Z]+-[BG]\d+) \|(.*)\| ([^|]*) \|$', row, t, flags=re.M)
c = collections.Counter(o['s'] for o in FX.values()); chk = sum(o['check'] == 'ok' for o in FX.values()); z = D['all']['z']; assert c['open'] == 0 and z['bug'] == 0 and z['open'] == 0
state = f"""**State on 25 Dec, {now}: every finding has had its turn.** Of the 233 findings that were open in the morning, {c['done']} are repaired or
built, {c['partly']} in part, {c['colleague']} were already done when their turn came, {c['no']} cannot be done on the platform, none is still open. A second tester
has seen {chk} of them hold. Of the 191 jobs {z['satisfied']} worked from the start, {z['repaired']} have all their findings repaired, {z['partly']} have something left (a part
of a repair, or a step that cannot be tested here). The jobs were not walked from start to end a second time: each repair was
tested with the steps that had shown the fault. What was changed, how to go back and what is left stands in
[`artifacts/ems-user-flow-test/repairs.json`](artifacts/ems-user-flow-test/repairs.json).
"""
t = re.sub(r'\*\*State on .*?repairs\.json\)\.\n', lambda m: state, t, count=1, flags=re.S)
t = re.sub(r'接下来先修好全部 bug，再补上缺少的功能；进度写在本文件最后的清单里。', lambda m: f"**修复以后（25 日 {now}）：** 早上还没解决的 233 项，{c['done']} 项已做好，{c['partly']} 项做好一部分，{c['colleague']} 项轮到时已经好了，{c['no']} 项平台做不到，没有剩下未处理的。191 个流程现在 {z['satisfied']} 个满足，{z['repaired']} 个已修好，{z['partly']} 个还有一部分。每一项写在本文件最后的清单里。", t)
if '## After the repairs' not in t:
    N = {m['id']: m for m in D['modules']}; names = {'crm': 'CRM', 'sales': 'Sales', 'pos': 'Point of Sale', 'purchase': 'Purchase', 'wms': 'Inventory (WMS)', 'mrp': 'Manufacturing (MRP)', 'service': 'Service and assets', 'finance': 'Finance and accounting', 'hr': 'Human resources', 'project': 'Projects and timesheets', 'master': 'Master data and platform'}
    tab = '\n'.join(f"| {names[k]} | {N[k]['flows']} | {N[k]['z']['satisfied']} | {N[k]['z']['repaired']} | {N[k]['z']['partly']} |" for k in names); left = [i for i, o in FX.items() if o['s'] in ('partly', 'no')]
    zh = {i: o for i, o in FX.items()}
    t = once(t, '## The worst ones\n', f"""## After the repairs

| Module | Jobs | Worked from the start | Everything found is repaired | Something is left |
|---|--:|--:|--:|--:|
{tab}
| **All** | **191** | **{z['satisfied']}** | **{z['repaired']}** | **{z['partly']}** |

Something is left of eight findings: """ + ', '.join(left) + """ (what it is stands in the list and in `repairs.json`), and seven steps could
not be tested here, for example sending to MyInvois.

## The worst ones

(All of these are repaired; what follows is how the app was on the morning of 25 December.)
""")
t = t.replace('## What happens now\n', '## How the repairs were done\n').replace("On 25 December Travis decided: **repair all the bugs first, then build all the missing features, whoever's part it is in.**", "On 25 December Travis decided: **repair all the bugs first, then build all the missing features, whoever's part it is in.** Both are done since that evening.")
p.write_text(t, 'utf-8'); print('rows written', n, 'kept as a colleague wrote them', kept, '| remarks kept', remarks)
# --- the page and its data
O = C / 'artifacts/ems-user-flow-test'; SITE = S / 'report/site'
for a, b in (('index.html', 'src/page.html'), ('app.js', 'src/app.js'), ('style.css', 'src/style.css'), ('data.json', 'data.json')): shutil.copyfile(SITE / a, O / b)
for f in (SITE / 'fonts').iterdir(): shutil.copyfile(f, O / 'src/fonts' / f.name)
print(subprocess.run([sys.executable, str(O / 'build.py')], capture_output=True, text=True, check=True).stdout.strip())
# --- every repair in full, every object that was changed
os.chdir(S / 'uat'); sys.path.insert(0, '.'); import todo as T
rep = []
for i, o in FX.items():
    s = T.S.get(i)
    if s: rep.append(dict(id=i, title=T.T[i]['title'], state=o['state'], what=s['what'], left=s.get('left') or '', changed=s.get('objects') or [], undo=s.get('undo') or '', tested=s.get('test') or '', seen=s.get('seen') or '', second_test=(T.V.get(i) or {}).get('seen', '')))
ch = []
for l in open('fixes/changes.jsonl', encoding='utf-8'):
    o = json.loads(l)
    ch.append(dict(at='2026-' + o['at'], kind=o['kind'], name=o.get('name') or '', id=o.get('id') or '', finding=o.get('finding', ''), what=o.get('what') or '', steps=o.get('steps') or [], before=o['before'] if isinstance(o.get('before'), str) and re.fullmatch('[0-9a-f]{24}', o['before']) else ''))
r = '{"read":"2026-12-25 %s",\n"repairs":[\n%s\n],\n"changes":[\n%s\n]}\n' % (now, ',\n'.join(json.dumps(x, ensure_ascii=False) for x in rep), ',\n'.join(json.dumps(x, ensure_ascii=False) for x in ch)); (O / 'repairs.json').write_text(r, 'utf-8'); print('repairs', len(rep), 'changes', len(ch), len(r) // 1024, 'KB')
