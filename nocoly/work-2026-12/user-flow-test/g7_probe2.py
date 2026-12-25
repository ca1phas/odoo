from g7_lib import *
from fixlib import _fn,_wf
I={r['name']:r['id'] for r in rows(W)}; c=I['Which one stays']; d=det(W,c,14)
code='var o={};for(var k in input)o[k]=input[k];\noutput={say:JSON.stringify(o)};'
save(W,c,14,'Which one stays',{'actionId':'102','maxRetries':1,'inputDatas':[{'name':x['name'],'value':x['value']} for x in d['inputDatas']],'code':code})
print(repr(det(W,c,14)['code'])[:200])
r=_fn.test_code(s,W,c,code,[{'name':x['name'],'value':'','type':2} for x in d['inputDatas']],action_id='102'); print(str(r)[:300])
nt=I['Merge opportunities']; NC={'appType':1,'sendContent':f'${c}-say$','accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleName':'Initiator','roleTypeId':0,'controlType':26,'flowNodeType':100,'appType':100}],'showTitle':True}
save(W,nt,27,'Merge opportunities',NC)
print(subprocess.run(['hap','--profile','nocoly','workflow','validate',W,'-a',APP],capture_output=True,text=True).stdout[-300:])
r=_wf.publish(s,W,True); print(json.dumps(r)[:300])
