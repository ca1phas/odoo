from fixlib import *
o=Sheet('Orders')
r=o.rule('6b2aa706ee32e0febcf07c9f'); print(json.dumps({k:r[k] for k in('name','type','checkType','disabled','filters','ruleItems')},ensure_ascii=False)[:1800])
b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':o.id,'appId':APP}); b=b.get('data',b)
for x in b: print(x['btnId'],x['name'],x.get('showType'),x.get('clickType'),x.get('workflowId'),x.get('isAllView'),'|',(x.get('desc') or '')[:90])
x=[x for x in b if x['name']=='Add Shipping'][0]; print(json.dumps(x,ensure_ascii=False)[:2500])
