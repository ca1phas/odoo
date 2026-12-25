from fixlib import *
for n,rn in (('Lots & Serial Numbers','one lot or serial'),('Storage Capacity Lines','one capacity per')):
    w=Sheet(n,'WMS-B9','wms3'); print('##',n)
    for c in w.controls: print(c['controlId'],c['type'],c['controlName'],c.get('alias'),c.get('fieldPermission'),'req' if c.get('required') else '',c.get('row'),c.get('dataSource','')[:26], (c.get('advancedSetting') or {}).get('defsource','')[:150])
    r=w.rule(rn); print(json.dumps(r,ensure_ascii=False)[:2500])
    h=[c for c in w.controls if 'Same' in c['controlName'] or c['controlId'] in('6b2bc03fbb0a1fd6d9c47679','6b2bc0423c113f177061f3e2')]
    print(json.dumps(h,ensure_ascii=False)[:2500])
