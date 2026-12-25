from m2_b7w3 import *
from fixlib import _wf,_fn
Q=B['Quantity That Counts (Service)']
import r5_new; r5_new.LANE='mrp2'
from r5_new import mk
which=sys.argv[1]
def addq(n,ty,act):
    def g(d):
        for b in d['filters']:
            for grp in b['conditions']: grp.append(cond(n,ty,Q,'Quantity That Counts (Service)',53,'12',[{'value':'0'}],act,6))
    return g
if which=='x4':
    f=Flow('6b2a01e4becccd95cf15e1dd',*L,quiet=0)
    try:
        for nm,ty,act in (('One of its by-products',SEARCH,'406'),("The bill's by-products",MANY,'400')): f.set(nm,addq(f.id(nm),ty,act))
        print([[ (c['filedValue'],c['conditionId'],c['filedTypeId'],[v.get('controlName') or v.get('value') for v in c['conditionValues']]) for c in g] for b in f.d("The bill's by-products")['filters'] for g in b['conditions']])
        f.publish(['One of its by-products',"The bill's by-products"],'a by-product set to 0 does not come out')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
if which=='xconf':
    f=mk('6b2932a6e4b29d3f7dd78375','MRP-B7'); ok,t=f.check(); print(ok)
    r=_wf.publish(s,f.wid,True); print({k:(r or {}).get(k) for k in('isPublish',)})
    n=wf_info(f.wid); print(n); change_log(kind='workflow',id=f.wid,name=n['name'],finding='MRP-B7',lane='mrp2',steps=['The by-products of the bill','Each of them joins the order','The order has its by-products listed'],what='a confirmed order lists the by-products of its bill',before='6b2e2daefde3866cd8dc8867',after=n['version'],backup='6b2932a6e4b29d3f7dd78375.25171407.json'); unlock(f.wid)
if which=='xcost':
    f=Flow('6b2b3e2cbecccd95cf0647df',*L)
    try:
        k=f.id('Which bill it was made by'); o=f.id('The order that made it'); y=f.id('The by-products of that bill')
        def ch(d):
            d['code']=CODE_.replace("// Whose by-products count: those listed on the order, or, for an order confirmed before the list was kept, those of its bill.","// Whose by-products share the cost: those listed on the order, or, for an order confirmed before the list was kept, those of its bill.")
            d['inputDatas']=d['inputDatas']+[{'name':'listed','value':f'${o}-{FL}$'},{'name':'order','value':f'${o}-rowid$'}]
        f.set(k,ch); f.results(k,{'listed':'1','bill':'11111111-1111-4111-8111-111111111111','order':'22222222-2222-4222-8222-222222222222'})
        f.set(y,lambda d:d.update(filters=two(y,MANY,'400',k)))
        def cq(d):
            for i in d['inputDatas']:
                if i['name']=='bqtys': i['value']=f'${y}-{Q}$'
        f.set('What it cost',cq); f.diff(); f.publish(['Which bill it was made by','The by-products of that bill','What it cost'],"the cost is shared by the order's own list of by-products")
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
