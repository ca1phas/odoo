from g7_lib import *
from fixlib import _fn,_wf
I={r['name']:r['id'] for r in rows(W)}; T,n,g,c=I['Button Trigger'],I['How many were selected'],I['The stages of the pipeline'],I['Which one stays']
code=open('g7_which.js').read()
FM=[('names','Opportunity'),('stage','Stage Name'),('prob','Probability'),('status','Status'),('notes','6ab0a634e43d174ab37530b2'),('revenue','Expected Revenue'),('priority','Priority'),('email','Email'),('phone','Phone'),('company','Company Name'),('contact','Contact Name'),('referred','Referred By')]
inp=[('ids',f'${T}-rowid$'),('made',f'${T}-ctime$')]+[(k,f'${T}-{fid(x)}$') for k,x in FM]+[('sseq',f'${g}-6aacb148e54d2a34fa4e403b$'),('snames',f'${g}-6aacb148e54d2a34fa4e403a$')]
save(W,c,14,'Which one stays',{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in inp],'code':code})
r=_fn.test_code(s,W,c,code,[{'name':a,'value':'','type':2} for a,b in inp],action_id='102'); print(str(r.get('msg')),[ (x['controlId'],x['type']) for x in (r.get('data') or {}).get('controls') or []])
CA=f'{W}_{c}'
if 'The ones that go' not in I:
    I['The ones that go']=add(W,c,13,'The ones that go',{'appId':CA,'appType':12,'selectNodeId':c,'actionId':'404','fields':[{'fieldId':'rest','notEmptyActionField':True}],'numberFieldValue':{},'execute':True},action='404',ws=CA,app_type=12)
print(json.dumps({k:v for k,v in det(W,I['The ones that go'],13).items() if k in('appId','fields','selectNodeId','actionId')}))
x=det(W,c,14); print([ (k['controlId'],k['type'],k.get('dataSource')) for k in x.get('controls') or []])
