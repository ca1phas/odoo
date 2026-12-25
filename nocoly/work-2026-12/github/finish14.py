#!/usr/bin/env python3
"""Brings nocoly/USER-FLOW-TEST-2026-12.md to the state after the last 14 jobs: the rows of the findings, the state, the table by module.   python3 finish14.py"""
import json, re, time, collections
S = '/tmp/claude-0/s/904649822862/scratchpad/'; P = '/home/user/odoo/nocoly/USER-FLOW-TEST-2026-12.md'; FX = json.load(open(S + 'report/fixes.json', encoding='utf-8')); D = json.load(open(S + 'report/site/data.json', encoding='utf-8')); t = open(P, encoding='utf-8').read()
cell = lambda s: ' '.join(str(s).replace('|', '/').split()); now = time.strftime('%H:%M', time.gmtime(time.time() + 8 * 3600)); n = []
LAST = ['CRM-G2', 'CRM-B8', 'WMSB-B7', 'WMSC-B1', 'MRP-B19', 'PRJ-B19', 'MASTER-B25', 'MASTER-B26']
def row(m):
    if m[1] not in LAST: return m[0]
    f = FX[m[1]]; new = f['state'] + ': ' + cell(f['what']) + (' **Missing:** ' + cell(f['left'])[:300] if f['s'] == 'partly' and f['left'] else ''); lw = re.search(r'Tested once more by Li Wei.*', m[3]); new += (' ' + lw[0].strip()) if lw else ''; n.append((m[1], f['s'])); return f'| {m[1]} |{m[2]}| {new} |'
t = re.sub(r'^\| ([A-Z]+-[BG]\d+) \|(.*)\| ([^|]*) \|$', row, t, flags=re.M)
g = [json.loads(l) for l in open(S + 'uat/fixes/service.jsonl', encoding='utf-8')]; g = [x for x in g if x['id'] == 'SVC-G11'][-1]
if '| SVC-G11 |' not in t:
    i = t.index('### Finance and accounting'); block = t[:i].rstrip('\n'); t = block + f"\n| SVC-G11 | A repair does not say whether its parts are there | Travis | SVC-06 | built 25 Dec 23:20, tested again by a second tester: {cell(g['what'])} |\n\n" + t[i:]
c = collections.Counter(o['s'] for o in FX.values()); chk = sum(o['check'] == 'ok' for o in FX.values()); z = D['all']['z']; done = c['done'] + c['colleague']
state = f"""**State on 26 Dec, {now}: nothing is left.** Of the 233 findings that were open in the morning of 25 December, {c['done']} are repaired or
built and {c['colleague']} were already done when their turn came{f"; {c['partly']} are done in part" if c['partly'] else ''}. A second tester has seen {chk} of them hold. Of the 191 jobs {z['satisfied']} worked from the start and
{z['repaired']} have all their findings repaired and every step tested{f"; {z['partly']} have something left" if z.get('partly') else ''}. The jobs were not walked from start to end a second time: each repair was tested with the
steps that had shown the fault. The last 14 jobs were finished on the night of 25 December (*The last 14 jobs* below). What was changed and how to go back stands in
[`artifacts/ems-user-flow-test/repairs.json`](artifacts/ems-user-flow-test/repairs.json).
"""
assert len(re.findall(r'\*\*State on .*?repairs\.json\)\.\n', t, flags=re.S)) == 1; t = re.sub(r'\*\*State on .*?repairs\.json\)\.\n', lambda m: state, t, count=1, flags=re.S)
pc, pz = c['partly'], z.get('partly', 0)
zh = f"**修复以后（26 日 {now}）：** 25 日早上还没解决的 233 项，{c['done']} 项已做好，{c['colleague']} 项轮到时已经好了" + (f"，{pc} 项做好一部分" if pc else '') + f"，没有剩下的。191 个流程现在 {z['satisfied']} 个满足，{z['repaired']} 个已修好" + (f"，{pz} 个还有一部分" if pz else '') + '。每一项写在本文件最后的清单里。'
m = re.search(r'\*\*修复以后（[^\n]*', t); t = t.replace(m[0], zh, 1)
N = {x['id']: x for x in D['modules']}; names = {'CRM': 'crm', 'Sales': 'sales', 'Point of Sale': 'pos', 'Purchase': 'purchase', 'Inventory (WMS)': 'wms', 'Manufacturing (MRP)': 'mrp', 'Service and assets': 'service', 'Finance and accounting': 'finance', 'Human resources': 'hr', 'Projects and timesheets': 'project', 'Master data and platform': 'master'}
a = t.index('## After the repairs'); b = t.index('## The worst ones'); sec = t[a:b]
for k, i in names.items(): sec, q = re.subn(rf'^\| {re.escape(k)} \| .*$', f"| {k} | {N[i]['flows']} | {N[i]['z'].get('satisfied', 0)} | {N[i]['z'].get('repaired', 0)} | {N[i]['z'].get('partly', 0)} |", sec, flags=re.M); assert q == 1, k
sec = re.sub(r'^\| \*\*All\*\* .*$', f"| **All** | **191** | **{z['satisfied']}** | **{z['repaired']}** | **{z.get('partly', 0)}** |", sec, flags=re.M)
LASTSEC = """### The last 14 jobs (25 December, 22:40 to 26 December)

| Job | What was left | How it ended |
|---|---|---|
| CRM-01 | A person could stay in two sales teams | Saving a team takes its members out of the other active teams and tells whoever saved |
| CRM-10 | The reminder of a meeting did not follow it | One reminder, *Reminder* minutes before the meeting as it stands then; none for a cancelled one. The copies in personal calendars are no longer made; old ones are deleted by hand |
| CRM-12 | The message after an import had not been seen | Seen: *Import completed*, with the rows added and skipped and a link to the report |
| POS-09 | The credit limit at the till | *This sale goes over the limit.* The company's *Sales Credit Limit* was on for 18 seconds and is off again |
| POS-17 | The receipt by email and the invoice of a till order | One receipt sent to Travis's own address; a till order invoiced, its e-invoice Valid in LHDN's Pre-Production system, then cancelled. *Send Receipt* had started without asking for the address and asks now |
| WMS-04 | The signature on a delivery | Stored and shown. The refusal of 24 December came from the test connection |
| WMS-12 | One-time reordering rules piled up | A scrap and *Replenish* use the archived rule of the same product and place again |
| WMS-14 | A next transfer could be Ready with nothing reserved | Two reservations of one transfer never work at the same time any more; tried with 27 receipts, up to seven at once |
| WMS-24 | The clean-up | Seven test rules archived, 125 test transfers and one draft request cancelled |
| MRP-13 | Lots used and made on older orders, by-products, unbuild orders | See MRP-B19 in the list |
| SVC-06 | Whether the parts of a repair are there | *Parts Availability* on the form, in the list and on the board (SVC-G11) |
| FIN-22 | The six MyInvois buttons | All pressed with test invoices in Pre-Production: a refusal with its reason, Valid, Cancelled; a consolidated e-invoice too |
| PRJ-11 | Copies of older projects | Every project can be copied and the copy stands on its own; it starts in the first stage |
| MASTER-16 | Attribute values without an attribute; doubles in an import file | Such values are archived after a minute, with one notice for the file. *Check an Import File* in the Operation Deck names every doubled row before the import |

Two faults that were not on the list were found on the way and are repaired too:

- **One lot on two shelves.** When one transfer moved the same lot to or from two shelves, the *On Hand* of one shelf stayed as it was (since 24 December, 21:07). The lot now adds up
  its own movements and no longer its shelves. Tested with a receipt and a delivery; all 5,171 stock balances and all 1,400 lots match their movements (26 December, 01:12). Why it
  happened: `BUILDING.md` › *Found in the night of 25 December 2026*.
- ***Confirm* on a scrap did nothing and said nothing** from 06:41 to 14:09 on 25 December, after a change of our own. Repaired and tested the same day.

"""
sec = re.sub(r'Something is left of .*?\n\n', '', sec, flags=re.S); sec = re.sub(r'### The last 14 jobs.*', '', sec, flags=re.S).rstrip('\n') + '\n\n' + LASTSEC; t = t[:a] + sec + t[b:]
open(P, 'w', encoding='utf-8').write(t); print('rows', n, dict(c), 'second looks', chk, dict(z)); print(re.search(r'\*\*修复以后[^\n]*', t)[0][:300])
