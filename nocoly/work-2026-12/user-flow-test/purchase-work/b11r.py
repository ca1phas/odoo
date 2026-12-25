from fixlib import *
f=Flow('6ac5be1dacc2cad9b036c5d4','MRP-B11','purchase')
for n in ('Which bill of materials?','An operation that waits for the product here','The transfer it is on','The sales order of the transfer','How much is made, and for whom?'):
    d=f.d(n); d.pop('code',None); print('##',n,f.id(n)); print(json.dumps({k:v for k,v in d.items() if k in('selectNodeId','actionId','appId','fields','filters','sorts','executeType','inputDatas','selectNodeObj','conditions','testMap','outputs')},ensure_ascii=False)[:3500])
i=[r['id'] for r in f.rows]; a=i.index(f.id('Which bill of materials?')); 
for r in f.rows[a-3:a+12]: print(r['id'],r['name'],r['type'],r.get('action'),r.get('prev') or r.get('prveId'))
unlock('6ac5be1dacc2cad9b036c5d4')
w=Sheet('Reordering Rules'); print([(c['controlName'],c['controlId'],c['type']) for c in w.controls if 'Made for' in c['controlName'] or 'Asked' in c['controlName']])
