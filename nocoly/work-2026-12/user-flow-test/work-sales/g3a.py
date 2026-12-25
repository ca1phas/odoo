from fixlib import *
o=Sheet('Orders'); w=Sheet('Order Lines'); c=o.c('6ab0c740e43d174ab37535b0'); nm={x['controlId']:x['controlName'] for x in w.controls}
print([nm.get(i,i) for i in c['showControls']]); print(json.dumps(c['advancedSetting'],ensure_ascii=False)[:2500]); print(c['fieldPermission'],c['row'],c['size'])
for r in w.rules(): print(r['ruleId'],r['name'],'OFF' if r['disabled'] else '', r['type'],r['checkType'],[ (i['type'],[nm.get(k['controlId'],k['controlId']) for k in i['controls']]) for i in r['ruleItems']])
b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':o.id,'appId':APP}); b=b if isinstance(b,list) else b.get('data')
for x in b: print(x['btnId'],x['name'],x.get('showType'),x.get('clickType'),x.get('workflowId'),x.get('isAllView'),end=' || ')
x=[x for x in b if x['name']=='Add Shipping'][0]; print('\n',json.dumps(x,ensure_ascii=False)[:2500])
