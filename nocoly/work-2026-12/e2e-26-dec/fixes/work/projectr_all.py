"""what every project should show as Still to Invoice: Odoo's lines, and three simpler ways"""
from projectr_lib import *
import collections, concurrent.futures as cf
names=['Projects','Orders','Order Lines','Tasks','Milestones']
with cf.ThreadPoolExecutor(5) as ex: R=dict(zip(names,ex.map(rows,names)))
say({k:len(v) for k,v in R.items()})
SO,SOI,STI='6b2b404e3c113f1770606fef','6b2b296c60452c88e5560575','6b2b7b60ee32e0febcf24040'
O_PROJ,O_ST,O_AMT,O_NO='6b2b0dc13c113f17705fb42d','6ab0a847e54d2a34fa4e7b96','6b2ad7b33c113f17705faa62','6ab0'
oc={c['controlId']:c for c in Sheet('Orders').controls}; O_NO=next(i for i,c in oc.items() if c['controlName']=='Number')
sale=next(o['key'] for o in oc[O_ST]['options'] if o['value']=='Sales Order')
L_O,L_GP,L_AMT,L_RATE='6ab0c740e43d174ab37535b1','6b2b40e03c113f177060736a','6b2ad206bb0a1fd6d9c22e72','6b2ad6eaee32e0febcf0875e'
T_P,T_SOI='6b201cbbe65be97d24838926','6b2b297260452c88e5560594'; M_P,M_SOI='6b29200d60452c88e554abfe','6b2e29ac4c38d63d3e83f35b'
one=lambda v:(rel(v) or [(None,None)])[0][0]
num=lambda v: float(v) if v not in (None,'') else 0.0
O={o['rowid']:o for o in R['Orders']}; L={l['rowid']:l for l in R['Order Lines']}
lof=collections.defaultdict(list)
for l in L.values(): lof[one(l.get(L_O))].append(l)
ty=collections.defaultdict(set)
for t in R['Tasks']:
    if one(t.get(T_SOI)): ty[one(t.get(T_P))].add(one(t.get(T_SOI)))
ml=collections.defaultdict(set)
for t in R['Milestones']:
    if one(t.get(M_SOI)): ml[one(t.get(M_P))].add(one(t.get(M_SOI)))
is_sale=lambda o: o and sale in str(o.get(O_ST))
def rate(o): 
    r=num(o.get('6b2ad6ad4c38d63d3e7f5550')); return r if r>0 else 1.0
def amt(l): return num(l.get(L_AMT))*rate(O.get(one(l.get(L_O)),{}))
out=[]
for p in R['Projects']:
    i=p['rowid']; own={o for o,x in O.items() if one(x.get(O_PROJ))==i}; so={one(p.get(SO))}-{None}; soi={one(p.get(SOI))}-{None}
    items=soi|ty[i]|ml[i]; ob={one(L[x].get(L_O)) for x in items if x in L}
    odoo=own|so|ob; full=[l for o in odoo if is_sale(O.get(o)) for l in lof[o]]; direct=own|so
    al=[l for l in full if one(l.get(L_GP)) in (i,None) or l['rowid'] in items or False]
    f=lambda S: round(sum(num(O[o].get(O_AMT)) for o in S if is_sale(O.get(o))),2)
    v=dict(id=i,name=p.get('6b201ca7050e3b2a11d0d7aa'),now=p.get(STI),own=f(own),ownso=f(own|so),allorders=f(odoo),odoo=round(sum(map(amt,al)),2),n=(len(own),len(own|so),len(odoo)))
    free=lambda S: sum(amt(l) for o in S if is_sale(O.get(o)) for l in lof[o] if not one(l.get(L_GP)))
    v['R']=round(free(direct)+sum(amt(l) for l in L.values() if one(l.get(L_GP))==i and is_sale(O.get(one(l.get(L_O)),{}))),2)
    if odoo: out.append(v)
json.dump(out,open('fixes/work/projectr_all.json','w'),indent=0)
bad=[v for v in out if abs(num(v['now'])-v['odoo'])>0.005]
say(len(out),'projects with an order by any link;',len(bad),'differ from Odoo;', sum(1 for v in out if abs(v['ownso']-v['odoo'])>0.005),'would with Project or Sales Order;',sum(1 for v in out if abs(v['allorders']-v['odoo'])>0.005),'would with all orders whole;',sum(1 for v in out if abs(num(v['now'])-v['own'])>0.005),'are not even what is meant today')
for v in out:
    if abs(num(v['now'])-v['odoo'])>0.005 or abs(v['ownso']-v['odoo'])>0.005: say(v['name'][:58],'| now',v['now'],'own',v['own'],'own+SO',v['ownso'],'all',v['allorders'],'ODOO',v['odoo'],v['n'])

say('--- what the simple way would give (R):',sum(1 for v in out if abs(v['R']-v['odoo'])<=0.005),'as Odoo,', sum(1 for v in out if abs(v['R']-v['odoo'])>0.005),'not')
for v in out:
    if abs(v['R']-v['odoo'])>0.005: say('   ',v['name'][:60],'R',v['R'],'Odoo',v['odoo'],v['n'])
