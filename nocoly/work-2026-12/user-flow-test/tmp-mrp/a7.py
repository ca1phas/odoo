import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def rl(w,pat):
    for r in w.rules if not callable(w.rules) else w.rules():
        t=json.dumps(r,ensure_ascii=False)
        if re.search(pat,r.get('name') or ''): print('RULE',r.get('name'),r.get('disabled'),t[:1500])
S=Sheet('Scrap','MRP-B21','mrp')
for c in S.controls:
    if re.search('Lot|Track|^Product$',c['controlName']): print(c['controlName'],c['controlId'],c['type'],c.get('dataSource'),c.get('sourceControlId'),c.get('fieldPermission'),c.get('strDefault'),c['advancedSetting'].get('filters','')[:700],'SHOW',[ (x) for x in (c.get('showControls') or [])][:4])
rl(S,'(?i)lot|track|serial')
U=Sheet('Unbuild Orders','MRP-B21','mrp'); rl(U,'.')
V=Sheet('Product Variants','MRP-B21','mrp')
for c in V.controls:
    if re.search('Track',c['controlName']): print('V',c['controlName'],c['controlId'],c['type'],c.get('dataSource'),c.get('sourceControlId'),c.get('sourceControlType'))
for b in U.buttons if not callable(U.buttons) else U.buttons(): print('BTN',b.get('name'),str(b.get('filters'))[:300])
