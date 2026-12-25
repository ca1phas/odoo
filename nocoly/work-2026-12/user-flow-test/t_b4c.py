from fixlib import *
w=Sheet('Activity Plan Launches','MASTER-B4',lane='master')
print(w.id)
print([ (b.get('name')) for b in w.buttons()])
print([(r['name'],r.get('disabled')) for r in w.rules()])
f=Flow('6ab3667394093ab76be367ea','MASTER-B4',lane='master')
def g(n):
    d=f.d(n); return {k:v for k,v in d.items() if v not in ('',None,[],{},False) and k in ('fields','filters','selectNodeName','appId','operateCondition','numberOfLimit','sorts')}
for n in ['Find Plan Steps','Find Created Launch Step Rows','Mark Parent Launch Completed','Create Typed Launch Step Rows']:
    print(n, json.dumps(g(n),ensure_ascii=False)[:1500])
