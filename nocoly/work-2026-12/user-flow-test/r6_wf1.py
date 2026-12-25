import r5_new as N
from r5_new import *
from fixlib import _fn,_clean
N.LANE='finance'; W='6b2e29d6ffa867db91768ca8'; CN='6ad9e5b04c214f5981bdde03'
I=ws_id('Invoices'); L=ws_id('Invoice Lines'); print(I,L)
lock(W,'FIN-B7','finance'); f=mk(W,'FIN-B7'); f.show(); assert len(f.nodes)==1
st=next(iter(f.nodes)); 
TYPE='6aa9f847e54d2a34fa4dfeee'; ORIG='6b2e29854c38d63d3e83f346'; DATE='6b2e29854c38d63d3e83f348'; COPY='6b2e29854c38d63d3e83f349'; REASON='6b2abc3a60452c88e555b348'; NUM='6aa9f847e54d2a34fa4dfeed'
CI,CCN='af9b889e-8e84-41ba-ac42-39a1b7a26039','eab71e3d-2d43-4cd3-af65-28c3f35ebd8c'; VB='85e5899a-cc81-4f02-a4d1-a77fbd62ce55'; DRAFT='0979d4bb-c722-4fa4-9591-1bfb0fb04d05'
def det(n,t):
  r=next(r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,CN),CN)['nodes'] if r['name']==n and r['type']==t); d=_fn.get_node_detail(s,CN,r['id'],t); return r['id'],_clean(d.get('data',d))
OD=det('Get the invoice as it now stands',7)[0]; _,tm=det('Make the new draft',6)
doc=search(f,st,'Get the document as it now stands',I,[('rowid','Record ID',2,'9',[ref(st,0,'rowid','Record ID')])])
f.set(doc,lambda d:d['filters'][0]['conditions'][0][0]['conditionValues'][0].update(appType=8,nodeType=0) )
opt=lambda k,v:{'value':{'key':k,'value':v}}
rf=f.add(doc,FORMULA,'The debit note reference',{'actionId':'106','type':2,'number':2,'execute':True,'formulaValue':f'IF(ISBLANK(${doc}-{REASON}$), ${doc}-{NUM}$, CONCAT(${doc}-{NUM}$, ", ", ${doc}-{REASON}$))'},action='106')
p=branch(f,rf,'Whose document is it?',"A customer's",[[cond(doc,7,TYPE,'Type',11,'1',[opt(CI,'Customer Invoice'),opt(CCN,'Customer Credit Note')],action='406')]],"A vendor's")
def make(after,name,typ):
  a=f.add(after,ACTION,name,action='1',ws=I); have={x['fieldId'] for x in f.det[a].get('fields') or []}
  fl=json.loads(json.dumps(tm['fields']).replace(OD,doc))
  for x in fl:
    i=x['fieldId']
    if i==TYPE: x.update(fieldValue=typ,nodeId='',fieldValueId='',fieldValueName='',sureNodeId='')
    if i in('6aa920d74a73a3142152e68b','6aa920d74a73a3142152e68c','6aa9f847e54d2a34fa4dfef0'):
      s0=next(y for y in fl if y['fieldId']=='6aa9f847e54d2a34fa4dfef0'); keep={k:x[k] for k in('fieldId','fieldName')}; x.update(copy.deepcopy(s0)); x.update(keep); x['fieldValueId']=DATE; x['fieldValueName']='Debit Note Date'
    if i=='6aa920d74a73a3142152e692': x['fieldValue']=f'${rf}-string_fx_id$'
    if i=='6aab8b6b7d58b0f449311740': x.update(fieldValue='',nodeId='',fieldValueId='',fieldValueName='',sureNodeId='')
  if ORIG not in {x['fieldId'] for x in fl}:
    y=copy.deepcopy(next(x for x in det('Make the vendor credit note',6)[1]['fields'] if x['fieldId']=='6ad9e5518b55cec05722026c')); y=json.loads(json.dumps(y).replace(OD,doc)); y['fieldId']=ORIG; y['fieldName']='Original Invoice Debited'; fl.append(y)
  else:
    y=json.loads(json.dumps(next(x for x in det('Make the vendor credit note',6)[1]['fields'] if x['fieldId']=='6ad9e5518b55cec05722026c')).replace(OD,doc)); t=next(x for x in fl if x['fieldId']==ORIG); t.update({k:v for k,v in y.items() if k not in('fieldId','fieldName')})
  f.set(a,{'appId':I,'appType':1,'actionId':'1','fields':fl}); return a
make(p[0],'Make the customer debit note',CI); make(p[1],'Make the vendor debit note',VB)
br=f.id('Whose document is it?')
q=search(f,br,'Find the debit note just made',I,[(ORIG,'Original Invoice Debited',29,'33',[ref(doc,7,'rowid','Record ID','406')],),('6aa9f847e54d2a34fa4dfeef','Status',11,'1',[opt(DRAFT,'Draft')])],sorts=[{'controlId':'ctime','controlType':16,'isAsc':False}])
def rel(d): d['filters'][0]['conditions'][0][0].update(sourceType=2,enumDefault=1)
f.set(q,rel)
p2=branch(f,q,'Are the lines wanted too?','Yes, and it is an invoice or bill',[[cond(doc,7,COPY,'Copy Lines',36,'29',action='406'),cond(doc,7,TYPE,'Type',11,'1',[opt(CI,'Customer Invoice'),opt(VB,'Vendor Bill')],action='406')]],'No')
_,lt=det('The lines to copy',13); l=f.add(p2[0],MANY,'The lines to copy',action='400',ws=L)
c=json.loads(json.dumps({k:lt[k] for k in('appId','appType','actionId','filters','sorts','execute') if k in lt}).replace(OD,doc).replace('6ad9e5c28f86b28656c738bb',l)); c['numberFieldValue']=lt.get('numberFieldValue') or {}
f.set(l,c)
oc,sb=det('One credit note line per invoice line',16); g=f.add(l,SUB,'One debit note line per line',ws=L)
f.set(g,{'appId':L,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':sb['subProcessId'],'subProcessName':sb['subProcessName'],'nextExecute':True,'executeAllCount':50000,'fields':[{**sb['fields'][0],'fieldValue':f'${q}-rowid$'}]})
_,cl=det('Clear the form for next time',6); u=f.add(f.id('Are the lines wanted too?'),ACTION,'Clear the form for next time',action='2',ws=I)
b=cl['fields'][0]; fs=[{**copy.deepcopy(b),'fieldId':i,'fieldName':n,'type':t,'isClear':True} for i,n,t in((REASON,'Reason',2),(DATE,'Debit Note Date',15),(COPY,'Copy Lines',36))]
f.set(u,{'appId':I,'appType':1,'actionId':'2','selectNodeId':doc,'fields':fs})
f.show()
