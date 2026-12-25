from fixlib import *
import json
w=Sheet('Products','MASTER-B12','sales'); OH,FC='6b10cb11a62994a5e396e97a','6b10cb11a62994a5e396e97b'
print([(w.c(i)['controlName']) for i in ['6aa8ea161204328eb1af101a','6aa8ea161204328eb1af1018','6aa8ea304720c515252be609','6aa8ea161204328eb1af1019']])
for r in w.rules():
    if any(c in (OH,FC) for it in r['ruleItems'] for c in [x['controlId'] for x in it.get('controls') or []]): print(r['name'],r['disabled'],r['type'],[i['type'] for i in r['ruleItems']],json.dumps(r['filters'])[:300])
print([v['name'] for v in w.views()])
v=w.view('List'); L=['6aa8ea0c4a22ad87b728cf0c','6aa8ea161204328eb1af101a','6aa8ea161204328eb1af1018','6aa8ea161204328eb1af1019',OH,FC,'6aa8ea304720c515252be609']
assert v['displayControls']==[x for x in L if x not in (OH,FC)]==v['showControls']
v['displayControls']=L; v['showControls']=L; v['advancedSetting']={**v['advancedSetting'],'customShowControls':json.dumps(L)}; v['editAdKeys']=['customShowControls']
w.save_view(v,['displayControls','showControls','advancedSetting'],'On Hand and Forecasted are columns')
v=w.view('Products'); v['displayControls']=v['displayControls']+[OH,FC]
w.save_view(v,['displayControls'],'On Hand and Forecasted on the cards')
