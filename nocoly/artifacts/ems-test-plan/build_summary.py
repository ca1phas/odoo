"""summary.json for the EMS test plan page, from nocoly/TEST-RUN-2026-12.md: the fixes (all phases), the flows run in
Phase 8, and how the items once still open were closed. Markdown emphasis and code marks are stripped: the page shows
plain text."""
import json, re, sys
import os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', 'TEST-RUN-2026-12.md')
OUT = os.path.join(HERE, 'summary.json')
lines = open(SRC, encoding='utf-8').read().split('\n')
def plain(s):
    s = re.sub(r'`([^`]*)`', r'\1', s); s = re.sub(r'\*\*([^*]+)\*\*', r'\1', s); s = re.sub(r'(?<![\w*])\*([^*]+)\*(?![\w*])', r'\1', s)
    return s.replace('\\|', '|').strip()
def table_after(heading):
    i = next((k for k, l in enumerate(lines) if l.strip() == heading), None)
    if i is None: sys.exit('missing heading: ' + heading)
    rows, k = [], i + 1
    while k < len(lines) and not lines[k].startswith('|'): k += 1
    head = [plain(c) for c in lines[k].strip().strip('|').split(' | ')]; k += 2
    while k < len(lines) and lines[k].startswith('|'):
        cells = [plain(c) for c in re.split(r'(?<!\\)\|', lines[k].strip())[1:-1]]
        if len(cells) == len(head): rows.append(dict(zip(head, cells)))
        else: sys.exit(f'{heading}: row with {len(cells)} cells, header {len(head)}: {lines[k][:120]}')
        k += 1
    return rows
fixed1 = table_after('## Fixed'); fixed8 = table_after('### Fixed in Phase 8')
fixes = [{'id': r['Id'], 'phase': '19–20 Dec', 'where': r['Where (owner)'], 'was': r['What was wrong'], 'now': r['What it is now'], 'retest': r['Re-tested']} for r in fixed1]
fixes += [{'id': r['Id'], 'phase': '20–21 Dec', 'where': r['Where'], 'was': r['What was wrong'], 'now': r['What it is now'], 'retest': r['Re-tested in the browser']} for r in fixed8]
tests = [{'flow': r['Flow'], 'done': r['What was done'], 'result': r['Result']} for r in table_after('### Tests run in Phase 8')]
# Round 2 (21 Dec): the A and E items, shown with the flows
tests += [{'flow': 'Round 2 · ' + r['Item'], 'done': r['Done'], 'result': r['Proof']} for r in table_after('### A and E — done 21 Dec, 17:20–18:45 app time')]
# Round 2 B, C and D: the flows with their logs and results
for head, tag in (('### B — FIFO and Perpetual valuation, E#3, E#8, E#12 — 21 Dec (browser logs from 19:03)', 'B'),
                  ('### C — F07-1, Manufacturing and Repair kinds — 21 Dec (browser log 20:34–21:26)', 'C'),
                  ('### D — the six features — 21 Dec (browser logs from 20:48)', 'D')):
    for r in table_after(head):
        name = r['Flow'].split(' — ')[0] if ' — ' in r['Flow'] else r['Flow'].split(':')[0]
        tests.append({'flow': f'Round 2 · {tag} · {name}', 'done': r['Flow'] + (f" (log {r['Log']})" if r['Log'] not in ('—', '') else ''), 'result': r['Result']})
closed = [{'id': r['Id'], 'how': r['How it was closed']} for r in table_after('### Closed on 21 Dec 2026 (was Still open)')]
json.dump({'source': 'nocoly/TEST-RUN-2026-12.md', 'fixes': fixes, 'tests': tests, 'closed': closed}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(fixes), 'fixes;', len(tests), 'flows;', len(closed), 'closed')
