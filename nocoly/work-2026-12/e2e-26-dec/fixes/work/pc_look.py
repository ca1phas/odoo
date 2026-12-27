import sys, json; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _menu
scan=json.load(open('tmp/extrap/scan.json'))
print(len(scan), 'entries; sections:', {x['s']:sum(1 for y in scan if y['s']==x['s']) for x in scan})
print('menu sample', list(_menu.items())[:1])
inv=[(x['w'],v['n'],v['k'],v['a'],v['sc']) for x in scan for v in x['views'] if str(v['a'])=='2']
print(len(inv), inv[:6])
def short(v):
    adv=v.get('advancedSetting') or {}
    return {k:(v[k] if len(str(v[k]))<260 else str(v[k])[:260]+'…') for k in v if k not in ('advancedSetting','filters','controls','fastFilters','groupFilters') and v[k] not in (None,'',[],{},False,0)}, {k:str(adv[k])[:160] for k in adv}
for ws,vn in [(inv[0][0],inv[0][1]),(inv[len(inv)//2][0],inv[len(inv)//2][1]),('Orders','Quotations & Orders'),('Orders','My Quotations')]:
    w=Sheet(ws); 
    try: v=w.view(vn)
    except Stop as e: print(ws,vn,e); continue
    a,b=short(v); print('==',ws,vn); print(json.dumps(a,ensure_ascii=False)); print(' adv',json.dumps(b,ensure_ascii=False))
    names={c['controlId']:c['controlName'] for c in w.controls}
    print(' display',[names.get(i,i) for i in v.get('displayControls') or []]); print(' show',[names.get(i,i) for i in v.get('showControls') or []][:14])
