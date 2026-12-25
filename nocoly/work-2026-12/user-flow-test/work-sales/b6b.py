import sys; sys.path.insert(0,'.')
import fixlib
from fixlib import *
W='6b2ba3e1ffa867db912a63af'; OL=ws_id('Order Lines'); LINE='6b2ba3f0ffa867db912a64c9'; CK='6b2ba3f2fde3866cd8360808'
if 'undo' in sys.argv: undo(W,'6b2bcd7afde3866cd89002ad','sales','my first version kept the run busy, so the second pricing started no new run and the products were not added'); 
f=Flow(W,'SALES-B6','sales')
try:
    g=f.add(CK,BRANCH,'Must it wait for its price?',extra={'gatewayType':2})
    kids=[r['id'] for r in f.rows if r['id'] in f.added and r['type']==PATH]
    q=[[{'nodeId':CK,'nodeName':'Has the price list been applied?','nodeType':14,'appType':12,'actionId':'102','filedId':'state','filedValue':'state','sourceType':0,'filedTypeId':2,'enumDefault':0,'conditionId':'1','conditionValues':[{'nodeId':'','nodeName':'','controlId':'','controlName':'','value':'no'}]}]]
    f.set(kids[0],lambda d:d.update(name='Yes, it is being priced again',operateCondition=q,conditions=q))
    f.set(kids[1],lambda d:d.update(name='No, go on',operateCondition=[],conditions=[]))
    a=f.add(kids[0],DELAY,'Let the price be worked out',action='301')
    c=f.d('6b2ba410e4b29d3f7d63bdd1'); c.pop('name'); c['secondFieldValue']['fieldValue']='15'; f.set(a,c)
    b=f.add(g,SEARCH,'The line, as it stands now',action='406',ws=OL)
    o=json.loads(json.dumps(f.d(LINE)).replace(LINE,b)); o.pop('name'); f.set(b,o)
    n=f.add(b,CODE,'Is it priced now?',action='102')
    src=f.d(CK); inp=json.loads(json.dumps(src['inputDatas']).replace(LINE,b))
    f.set(n,lambda d:d.update(code=f.code(CK),inputDatas=inp,actionId='102',maxRetries=src.get('maxRetries')))
    f.results(n,{'mode':'priced','found':'r','key':'Meal|1|1','product':'Meal','qty':'1','factor':'1'})
    for p in ('6b2ba3f4becccd95cf461cd1','6b2ba3f4becccd95cf461cd2'):
        def sw(d):
            x=json.loads(json.dumps(d['conditions']).replace(CK,n).replace('Has the price list been applied?','Is it priced now?')); d['conditions']=x; d['operateCondition']=x
        f.set(p,sw)
    f.set('6b2ba3f9fde3866cd83609d2',{'selectNodeId':b})
    def wp(d): d['inputDatas']=json.loads(json.dumps(d['inputDatas']).replace(LINE,b))
    f.set('6b2ba415e4b29d3f7d63ca52',wp)
    f.show(); print(f.check()[0])
    for p in ('6b2ba3f4becccd95cf461cd1','6b2ba3f4becccd95cf461cd2'): print([(x['nodeId']==n,x['conditionId'],x['conditionValues'][0]['value']) for y in f.d(p)['conditions'] for x in y])
    print([i['value'] for i in f.d(n)['inputDatas']]==[i['value'] for i in inp], f.d(b).get('executeType'), LINE in json.dumps(f.d('6b2ba415e4b29d3f7d63ca52')))
    if 'go' in sys.argv: f.publish(['Must it wait for its price?','Yes, it is being priced again','No, go on','Let the price be worked out','The line, as it stands now','Is it priced now?','Yes','Not priced yet','Those chosen','Which products, and what does each cost?'],'a combo that is being priced again waits 15 seconds and looks at its line once more before it adds the products or says that it could not')
    else: f.drop()
except Exception as e:
    print('ERR',repr(e)[:800]); f.drop(); raise
