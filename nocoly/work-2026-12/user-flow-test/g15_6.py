from fixlib import *
from fixlib import _fn,_clean
S='6b2e308de4b29d3f7deeb984'
O={x['key']:x['value'] for n in('Type','Payment Status') for x in Sheet('Invoices').c(n)['options']}
K={'6b2e3091becccd95cfc8e136':['af9b889e-8e84-41ba-ac42-39a1b7a26039','82d8153e-55f1-4482-9990-7a8071f0a1b3'],'6b2e3092ffa867db917d9318':['eab71e3d-2d43-4cd3-af65-28c3f35ebd8c']}
PAY=['e8a1d5f7-3c64-4b2e-9f80-6d7c1b3a5e92','5423c5b7-423e-5a2d-936a-1975ffbb15fa']
for n,k in K.items():
    d=_fn.get_node_detail(s,S,n,9); d=_clean(d.get('data',d)); a=d['filters'][0]['conditions'][0]
    print(json.dumps(a[2]['conditionValues'])[:300])
    mk=lambda l:[{'value':{'key':x,'value':O[x]}} for x in l]
    a[2]['conditionValues']=mk(k); a[3]['conditionValues']=mk(PAY)
    _fn.save_node(s,S,n,9,{k:v for k,v in d.items() if k!='name'},name=d.get('name'))
    d=_fn.get_node_detail(s,S,n,9); d=_clean(d.get('data',d)); a=d['filters'][0]['conditions'][0]
    print([[v['value'] for v in c['conditionValues']] for c in a[2:4]], d.get('name'), d.get('reportControlId'), d.get('reportType'), d.get('appId'))
print(subprocess.run(['hap','--profile','nocoly','workflow','validate',open('g15.id').read().strip(),'-a',APP],capture_output=True,text=True).stdout[-600:])
