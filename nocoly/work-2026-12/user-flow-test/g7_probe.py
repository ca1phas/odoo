from g7_lib import *
st=rows(W)[0]; print(st, json.dumps(det(W,st['id'],0))[:300])
T=st['id']
n=add(W,T,9,'How many were selected',{'appId':L,'appType':8,'selectNodeId':T,'actionId':'105','execute':True},action='105',ws=L)
g=add(W,n,13,'The stages of the pipeline',{'appId':STG,'appType':1,'actionId':'400','filters':[],'sorts':[{'controlId':'6aacb148e54d2a34fa4e403b','controlType':6,'isAsc':True}],'numberFieldValue':{'fieldValue':'100'},'execute':True},action='400',ws=STG)
json.dump(dict(T=T,n=n,g=g),open('g7_ids.json','w'))
inp=[('count',f'${n}-number_fx_id$'),('ids',f'${T}-rowid$')]+[(k,f'${T}-{fid(x)}$') for k,x in (('name','Opportunity'),('stage','Stage'),('stagename','Stage Name'),('prob','Probability'),('status','Status'),('tel','Phone'),('notes','6ab0a634e43d174ab37530b2'))]+[('made',f'${T}-ctime$'),('sids',f'${g}-rowid$'),('sseq',f'${g}-6aacb148e54d2a34fa4e403b$'),('snames',f'${g}-6aacb148e54d2a34fa4e403a$')]
c=add(W,g,14,'Which one stays',action='102')
save(W,c,14,'Which one stays',{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in inp],'code':b64('var o={};for(var k in input)o[k]=input[k];\noutput={say:JSON.stringify(o)};')})
print(json.dumps(det(W,c,14))[:500])
r=_fn.test_code(s,W,c,b64('var o={};for(var k in input)o[k]=input[k];\noutput={say:JSON.stringify(o)};'),[{'name':a,'value':'','type':2} for a,b in inp],action_id='102'); print(str(r)[:300])
nt=add(W,c,27,'Merge opportunities',{'appType':1,'sendContent':f'${c}-say$','accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleName':'Initiator','roleTypeId':0,'controlType':26,'flowNodeType':100,'appType':100}],'showTitle':True})
json.dump(dict(T=T,n=n,g=g,c=c,nt=nt),open('g7_ids.json','w'))
print(subprocess.run(['hap','--profile','nocoly','workflow','validate',W,'-a',APP],capture_output=True,text=True).stdout[-500:])
r=_wf.publish(s,W,True); print(json.dumps(r)[:400])
