#!/usr/bin/env python3
"""Which buttons, automations, rules, pages and worksheets of the module are in no flow and not in not_covered."""
import json,re
U='/tmp/claude-0/s/904649822862/scratchpad/uat'
d=json.load(open(f'{U}/flows/sales.json')); m=json.load(open(f'{U}/modules.json'))['modules']['sales']
norm=lambda s: re.sub(r'[^a-z0-9]+',' ',s.lower().replace('’',"'")).strip()
hay=norm(' | '.join([c for f in d['flows'] for c in f['covers']]+[x['item']+' '+x['why'] for x in d['not_covered']]))
exec(open(f'{U}/work-sales/cfg.py').read().split('if __name')[0])
W=json.load(open(f'{U}/snap/wfindex.json'))
print('worksheets missing', [w for w in m['worksheets'] if norm(w) not in hay], 'pages', [p for p in m['pages'] if norm(p) not in hay])
for ws in m['worksheets']:
    miss=[b['name'] for b in ALL[ws]['btns'] if norm(b['name']) not in hay]; print('buttons',ws,miss)
print('automations missing:')
for w in W:
    if w['module']=='sales' and w['on'] and w['kind']!='button' and norm(w['name']) not in hay: print('  ',w['id'],w['ws'],'›',w['name'])
print('rules missing:')
for ws in m['worksheets']:
    for r in ALL[ws]['info'].get('rules') or []:
        if not r['disabled'] and norm(r['name']) not in hay: print('  ',ws,'›',r['name'])
