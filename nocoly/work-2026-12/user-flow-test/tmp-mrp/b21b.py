import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
L,T='6b2de9a24c38d63d3e83c091','6b2de9a24c38d63d3e83c093'
D=Sheet('Stock Move Lines')
for r in D.rules():
    t=json.dumps(r)
    if '6b29fb6fbb0a1fd6d9c15d31' in t: print('EX',r['name'],re.findall(r'\{[^{}]*6b29fb6fbb0a1fd6d9c15d31[^{}]*\}',t)[:1]); break
U=Sheet('Unbuild Orders','MRP-B21','mrp')
pos={'Lot/Serial Number':(3,0,6),'Source Location':(4,0,6),'Destination Location':(4,1,6),'Product Transfer':(5,0,6),'Components Transfer':(5,1,6),'Product Template':(6,0,6),'Product Tracking (Service)':(7,0,6)}
U.change({n:dict(row=a,col=b,size=c) for n,(a,b,c) in pos.items()},'the lot field stands under the quantity; the rows below moved down by one')
import copy
fx=copy.deepcopy(U.rule('An unbuild order is fixed once done'))
if L not in json.dumps(fx):
    x=copy.deepcopy(fx['ruleItems'][0]['controls'][0]); x['controlId']=L; fx['ruleItems'][0]['controls'].append(x); U.save_rule(fx,'the lot is fixed too once the order is done')
if not [r for r in U.rules() if r['name']=='A lot or serial number is asked for tracked products']:
    b=copy.deepcopy(U.rule('Without a manufacturing order, a bill of material is needed'))
    for k in('ruleId',): b.pop(k)
    b['name']='A lot or serial number is asked for tracked products'
    g=b['filters'][0]['groupFilters'][0]; g.update(controlId=T,dataType=30 if 0 else 11,filterType=2,values=['d36d1a50-fe71-4740-bb56-f0cea3a35b7b','6b007aa7-9beb-499b-a879-34994f220fdf'])
    it=b['ruleItems'][0]; it['controls'][0]['controlId']=L; sh=copy.deepcopy(it); sh['type']=1; b['ruleItems']=[sh,it]
    U.save_rule(b,'shows the lot field and requires it when the product is tracked')
for r in U.rules():
    if 'lot' in r['name'].lower(): print(r['name'],[(i['type'],[c['controlId'][-4:] for c in i['controls']]) for i in r['ruleItems']],str(r['filters'])[:600])
