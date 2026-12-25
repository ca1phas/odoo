from cj import *
f=Flow('6b2b20f5fde3866cd8b39c44','FIN-B11','finance')
try:
  d=f.d('What the model takes'); print({k:(str(v)[:200]) for k,v in d.items() if k not in('code','inputDatas')})
finally: f.drop()
f=Flow('6b20d8dea418ccd6c09e18e7','FIN-B11','finance')
try:
  f.show()
  for i,n in f.nodes.items():
    if n['type']==ACTION: print(n['name'],[(x.get('alias') or x.get('fieldId'),x.get('fieldValueName') or x.get('fieldValue'),x.get('isClear')) for x in f.d(i).get('fields') or []])
finally: f.drop()
w=Sheet('Bank Reconciliation Lines','FIN-B11','finance'); c=w.c('Written as') if any(x['controlName']=='Written as' for x in w.controls) else [x for x in w.controls if x['controlId']=='6b2b1fdf3c113f17705fc117'][0]
print(json.dumps({k:v for k,v in c.items() if v not in(None,'',[],{})},ensure_ascii=False)[:900]); print([(c['controlName'],c.get('row'),c.get('col'),c.get('size'),c['fieldPermission'],c.get('sectionId')) for c in w.controls][-14:])
