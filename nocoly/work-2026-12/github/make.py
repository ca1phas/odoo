#!/usr/bin/env python3
"""Files of the log for GitHub, on top of the newest versions of branch 19.0 (fetched into this folder).  out/<path in the repository>"""
import json, re, sys, time, shutil
from pathlib import Path
H = Path(__file__).resolve().parent; S = H.parent; OUT = H / 'out'; FX = json.load(open(S / 'report/fixes.json', encoding='utf-8')); now = time.strftime('%H:%M', time.gmtime(time.time() + 8 * 3600)); day = time.strftime('%-d %b', time.gmtime(time.time() + 8 * 3600))
def put(p, t): q = OUT / p; q.parent.mkdir(parents=True, exist_ok=True); q.write_text(t, 'utf-8'); print(p, len(t.encode()) // 1024, 'KB')
def once(t, a, b): assert t.count(a) == 1, (t.count(a), a[:80]); return t.replace(a, b)
cell = lambda s: ' '.join(str(s).replace('|', '/').split())
# 1. the list: only rows that nobody else has written in
t = (H / 'USER-FLOW-TEST-2026-12.md').read_text('utf-8'); n = 0; kept = []
def row(m):
    global n
    i, f = m[1], FX.get(m[1]); old = m[3].strip()
    if not f: return m[0]
    if old != 'open' and not old.startswith(('repaired 25 Dec', 'built 25 Dec', 'repaired in part', 'built in part', 'being worked on')): kept.append(i); return m[0]
    if f['s'] == 'open': new = 'being worked on' + (': ' + cell(f['what']) if f['what'] and 'came back' in f['state'] else '') if f['s'] == 'open' and f.get('what') else 'open'
    else: new = f['state'] + ': ' + cell(f['what']) + (' **Missing:** ' + cell(f['left'])[:300] if f['s'] == 'partly' and f['left'] else '')
    n += 1; return f'| {i} |{m[2]}| {new} |'
t = re.sub(r'^\| ([A-Z]+-[BG]\d+) \|(.*)\| ([^|]*) \|$', row, t, flags=re.M)
import collections; c = collections.Counter(o['s'] for o in FX.values()); chk = sum(o['check'] == 'ok' for o in FX.values())
state = f"""**State on {day}, {now}.** Of the 233 findings that were open in the morning, {c['done']} are repaired or built, {c['partly']} in part, {c['colleague']} were
already done when their turn came, {c['no']} cannot be done on the platform, {c['open']} are still open. A second tester has seen {chk} of them hold. What was changed,
how to go back and what is left stands in [`artifacts/ems-user-flow-test/repairs.json`](artifacts/ems-user-flow-test/repairs.json).
"""
if '**State on ' in t: t = re.sub(r'\*\*State on .*?repairs\.json\)\.\n', lambda m: state, t, flags=re.S)
else: t = once(t, '## Where to look\n', state + '\n## Where to look\n')
a = "- Records named `TEST UAT …` belong to this test. The repairs use them again."
if a in t: t = t.replace(a, a + "\n  Travis decided on 25 December: they stay until Teh Li Wei has tested the repairs again; then they are archived, not deleted.")
a = "MISC/2026/00014 cancel each other out."
if a in t and 'RINV/2026/00012' not in t: t = once(t, a, a + " A fourth, the credit note RINV/2026/00012 (RM 54.00), was posted in the\njournal *Sales* by mistake in the afternoon; it was cancelled at 16:54 and its match with TFS/2026/00046 is undone.").replace('Three entries stand in real journals:', 'Four entries stood in real journals:')
put('nocoly/USER-FLOW-TEST-2026-12.md', t); print('  rows written', n, '| left as a colleague wrote them', kept)
# 2. every repair in full, and every object that was changed
L = {}; import os; os.chdir(S / 'uat'); sys.path.insert(0, '.'); import todo as T
rep = []
for i, o in FX.items():
    s = T.S.get(i)
    if s: rep.append(dict(id=i, title=T.T[i]['title'], state=o['state'], what=s['what'], left=s.get('left') or '', changed=s.get('objects') or [], undo=s.get('undo') or '', tested=s.get('test') or '', seen=s.get('seen') or '', second_test=(T.V.get(i) or {}).get('seen', '')))
ch = []
for l in open('fixes/changes.jsonl', encoding='utf-8'):
    o = json.loads(l); ch.append(dict(at='2026-' + o['at'], kind=o['kind'], name=o.get('name') or '', id=o.get('id') or '', finding=o.get('finding', ''), what=o.get('what') or '', steps=o.get('steps') or [], before=o['before'] if isinstance(o.get('before'), str) and re.fullmatch('[0-9a-f]{24}', o['before']) else ''))
put('nocoly/artifacts/ems-user-flow-test/repairs.json', '{"read":"2026-12-%s %s",\n"repairs":[\n%s\n],\n"changes":[\n%s\n]}\n' % (time.strftime('%d', time.gmtime(time.time() + 8 * 3600)), now, ',\n'.join(json.dumps(x, ensure_ascii=False) for x in rep), ',\n'.join(json.dumps(x, ensure_ascii=False) for x in ch)))
# 3. claims and requests
t = (H / 'CLAIMS.md').read_text('utf-8'); O = [i for i, o in FX.items() if o['s'] == 'open']
mine = f"| 2026-12-25 08:00 | 2026-12-26 12:00 | hong (Travis) | All modules: repairs and missing features of the user-flow test | Still open at {now}: {', '.join(O)} | the ones named in those findings; before each change the live version is read again | What is finished, with every workflow and field that was changed and the version before, is in `artifacts/ems-user-flow-test/repairs.json`. Please build on the live version, not on an older copy. *Inventory Sub - plan reservation lines* and the points of Li Wei's claim above are left alone |\n"
t = re.sub(r'^\| 2026-12-25 08:00 \|.*hong \(Travis\) \| All modules.*\n', '', t, flags=re.M)
lines = t.split('\n'); k = next(i for i, l in enumerate(lines) if l.startswith('## Requests')); 
while not lines[k - 1].startswith('|'): k -= 1
lines.insert(k, mine.rstrip('\n')); t = '\n'.join(lines)
req = f"""| 2026-12-25 | hong (Travis) | Inventory | *Answer to your line of 25 Dec.* These repairs in Inventory's workflows are finished and seen by a second tester; please test them again: WMS-B1, B3, B6, B7, B10, B11, WMSB-B1, B2, B3, B4, B5, B6, B8, B9, B10, WMSC-B2, WMSD-B1, SALES-B9, MRP-B11, B12, B20; in part: WMSB-B7, WMSC-B1. Finished too, but not seen by the second tester yet: WMS-B8 changed *Inventory - Lot/Serial from name* (25 Dec, 16:43): a receipt whose type has *Create New Lots* off and *Use Existing Lots* on makes no new lot. Still being worked on: WMSD-B2, SALES-B8, SALES-G1, WMS-B5, MRP-B13, MRP-B19. Seen beside it: *Request a Count* fails (20006, too many source records) for a product with more than 100 lots at one place (BAL/04181, 15:45) | |
| 2026-12-25 | hong (Travis) | App Owner, Point of Sale (Casimir) | Please close the till session **POS/2026/00040** of Shah Alam, open since 15 Dec at 11:07, or say that it may be closed. Since 25 Dec a product of a shop cannot be archived while a session of that shop is open, as in Odoo, so it holds back all the products of the till | |
| 2026-12-25 | hong (Travis) | App Owner | For your record, roles changed at Travis's word (backed up first, read back cell by cell; every other cell as before). Wider: *Purchase User* and *Purchase Administrator* read Reordering Rules and Packaging Barcodes; *Invoicing* opens the page Invoice Analysis; *Sales Manager* keeps Delivery Methods and Delivery Price Rules and opens Sales Performance Dashboard; *Salesperson - Personal Pipeline* reads the lines of own customer invoices; *Manufacturing Administrator* may press Compute Cost from Bill; twelve roles that keep settings open Configuration Dashboard; new role *Product Manager*, without members. Narrower: *Project Administrator* no longer sees Hourly Cost; *Member* no longer sees Invoices, Invoice Lines, Payments and the Sales Performance Dashboard, and no longer imports, exports or shares. Nobody was added to or taken out of a role | |
| 2026-12-25 | hong (Travis) | Everyone | *Workflow runs of December:* 908,000 of 1,000,000 used at 16:46. Travis knows and decided that the tests go on; more runs are added when they are used up, and the tests stop by themselves at 990,000 until that is done | |
| 2026-12-25 | hong (Travis) | Everyone | New worksheet **Operation Deck** (group Dashboards), at Travis's wish: one page per module that looks and works like Odoo, as views of that worksheet. CRM and Sales can be tried now, thirteen more are being checked. The pages read EMS and press its own buttons; they change no workflow or field of yours. Only administrators see it for now | |
"""
if 'Answer to your line of 25 Dec.' not in t:
    lines = t.split('\n'); k = next(i for i, l in enumerate(lines) if l.startswith('## Recently released'))
    while not lines[k - 1].startswith('|'): k -= 1
    lines[k:k] = req.rstrip('\n').split('\n'); t = '\n'.join(lines)
put('nocoly/CLAIMS.md', t)
# 4. build notes and where we stand
t = (H / 'BUILDING.md').read_text('utf-8'); add = (S / 'report/building_add.md').read_text('utf-8')
if 'Found 25 Dec 2026, while repairing' not in t: t = t.rstrip('\n') + '\n' + add
put('nocoly/BUILDING.md', t)
t = (H / 'CONTEXT.md').read_text('utf-8'); a = "test in the browser with the finding's own steps, then update the list.\n"
if 'Travis on 25 Dec, 15:10' not in t: t = once(t, a, a + """**Decisions of Travis on 25 Dec, 15:10 to 16:40:** the missing features are built in the live app, rights of roles included; the
tests go on although the workflow runs of the month are nearly used up, more are added when needed; *Inventory - Lot/Serial from
name* respects "existing lots only"; the new version of the Point of Sale page is shown as soon as it is tested; *Member* no longer
opens the dashboard with invoice totals; the records `TEST UAT …` stay until Teh Li Wei has tested again, then they are archived, not
deleted. A new worksheet *Operation Deck* gets one Odoo-like page per module (`CLAIMS.md` › *Requests*).
""")
put('nocoly/CONTEXT.md', t)
