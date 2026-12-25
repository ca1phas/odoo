from cj import *
w=Sheet('Bank Reconciliation Lines','FIN-B11','finance'); print('RL', [(c['controlName'],c['controlId'][-4:],c['type'],c.get('dataSource','')[-4:],c.get('fieldPermission'),c.get('row'),c.get('sectionId','')[-4:]) for c in w.controls])
j=Sheet('Journal Items','FIN-B11','finance'); print('JI',[(c['controlName'],c['controlId'],c['type'],c.get('dataSource','')) for c in j.controls if re.search('Tax|Base|Grid|Originator|Repart',c['controlName'])])
f=Flow('6b2b20f5fde3866cd8b39c44','FIN-B11','finance')
try:
  for n in ["Its tax","The tax's own account","Its line","The line of its tax"]:
    d=f.d(n); print(n,cs((d.get('filters') or [{}])[0].get('conditions') or d.get('conditions'))[:300],[(x.get('fieldId'),x.get('alias'),x.get('nodeName'),x.get('fieldValueName') or x.get('fieldValue')) for x in d.get('fields') or []], {k:d.get(k) for k in ('selectNodeId','selectNodeName','actionId')})
  print(f.code('What the model takes')); print([(x['name'],x['value']) for x in f.d('What the model takes')['inputDatas']])
finally: f.drop()
f=Flow('6b20d83fa418ccd6c09dde0e','FIN-B11','finance')
try:
  for n in ["Book the line in the transaction's entry","The item books the line again","The line keeps its item","The line is applied"]:
    d=f.d(n); print(n,[(x.get('fieldId'),x.get('alias'),x.get('nodeName'),x.get('fieldValueName') or x.get('fieldValue')) for x in d.get('fields') or []])
  print(f.code('Its part of the plan')[:1500]); print([(x['name'],x['value']) for x in f.d('Its part of the plan')['inputDatas']])
finally: f.drop()
