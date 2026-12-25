from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import *
F='PRJ-B21'; KEY='7d1c9e52-4b3a-5f86-a1d7-2e60c8b94f13'
O='6ab0c740e43d174ab37535b2'; M='6b29200d60452c88e554abf3'
SI='6b2e29ac4c38d63d3e83f35b'; PC='6b2e29ac4c38d63d3e83f35d'; WAS='6b2e29ac4c38d63d3e83f35e'; TOK='6b2e29b24c38d63d3e83f363'; RE='6b29200d60452c88e554ac01'
Q='6ab0c864e43d174ab37535fb'; QD='6ab0c864e43d174ab37535fd'; TS='6b2b29543c113f17705ff2d3'
SN='Its milestones changed, or its quantity'
f=newflow('Sales - The milestones reached are the delivered quantity of an order line','A service tracked by Project Milestones: the shares of its reached milestones are its Quantity Delivered.',F,
  lambda st:{'appId':O,'triggerId':'4','assignFieldIds':[Q,TOK],'operateCondition':[[cond(st,0,TS,'Track Service',11,'1',[{'value':{'key':KEY,'value':'Project Milestones'}}],enum=1)]]},SN)
st=f.st; open('work-sales2-w1.id','w').write(f.wid)
su=f.add(st,FORMULA,'The shares reached',action='107',ws=M)
f.set(su,{'appId':M,'appType':1,'actionId':'107','execute':True,'reportControlId':PC,'reportType':3,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[cond(su,18,SI,'Sales Order Item',29,'33',[ref(st,0,'rowid','Record ID')],'107',1),cond(su,18,RE,'Reached',36,'29',[],'107')]]}]})
li=search(f,su,'The order line now',O,[('rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')])])
fx=f.add(li,FORMULA,'What that is in its quantity',action='100')
f.set(fx,{'actionId':'100','number':2,'execute':True,'nullZero':True,'formulaValue':f'${su}-number_fx_id$*${li}-{Q}$/100'})
qc=[[cond(li,7,QD,'Quantity Delivered',6,'10',[ref(fx,9,'number_fx_id','number')|{'actionId':'100'}],'406')],[cond(li,7,QD,'Quantity Delivered',6,'8',[],'406')]]
p=branch(f,fx,'Is another quantity delivered?','Yes',qc,'No')
u=f.add(p[0],ACTION,'It is what is delivered',action='2',ws=O)
f.set(u,{'appId':O,'appType':1,'actionId':'2','selectNodeId':li,'executeType':0,'fields':[{'fieldId':QD,'type':6,'enumDefault':0,'fieldValue':f'${fx}-number_fx_id$'}]})
for n in(su,fx,p[0],u):
    d=f.d(n); print(d['name'],{k:d.get(k) for k in('reportControlId','reportType','formulaValue','number','nullZero','execute')},json.dumps([[ (c['filedId'][-4:],c['filedTypeId'],c['conditionId'],[ (v.get('nodeId'),v.get('controlId')) for v in c['conditionValues']]) for c in a] for a in (d.get('conditions') or (d.get('filters') or [{}])[0].get('conditions') or [])]),[ (x['fieldId'],x['fieldValue']) for x in d.get('fields') or []])
finish(f,'reached milestones make the delivered quantity of their order line')
