from fixlib import *
from fixlib import _fn
F=json.load(open('r1_g4.json')); I=F['ids']; AC=ws_id('Activities')
Q={c['controlName']:c for c in Sheet('Maintenance Requests').controls}; A={c['controlName'].strip():c for c in Sheet('Activities').controls}
f=Flow(F['wid'],'SVC-G4','service')
try:
    hand={q:f.d(n)['fields'] for q,n in (('Technicians','Hand it over to the technician'),('Created by User','Hand it over to who made the request'))}
    for n in ('Hand it over to the technician','Hand it over to who made the request'): f.remove(n,replaced=True)
    f.remove('Who does it?',replaced=True); f.show()
    left=[r['name'] for r in f.rows]; assert 'Another technician' not in left,left
    mv=f.id('Move it to the day'); had=set(f.nodes); b=f.add(mv,BRANCH,'Is it for the same person?',extra={'gatewayType':2}); _fn.add_node(s,f.wid,PATH,b,name=''); f._read()
    ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(ps)==3
    R={'nodeId':I['r'],'nodeName':'The request now','nodeType':7,'appType':1,'actionId':'406'}
    tech=lambda cid:{**R,'filedId':Q['Technicians']['controlId'],'filedValue':'Technicians','filedTypeId':26,'enumDefault':0,'conditionId':cid,'conditionValues':[]}
    same=lambda q:{'nodeId':I['o'],'nodeName':'Its open to-do','nodeType':7,'appType':1,'actionId':'406','filedId':A['Assigned To']['controlId'],'filedValue':'Assigned To','filedTypeId':26,'enumDefault':0,'conditionId':'9','conditionValues':[{**R,'controlId':Q[q]['controlId'],'controlName':q,'sureNodeId':I['r']}]}
    for p,nm,c in ((ps[0],'Yes, nothing to hand over',[[tech('7'),same('Technicians')],[tech('8'),same('Created by User')]]),(ps[1],'No, it is for the technician now',[[tech('7')]]),(ps[2],'No, it is for who made the request',[])): f.set(p,lambda d:d.update(name=nm,operateCondition=c,conditions=c))
    for p,q,nm in ((ps[1],'Technicians','Hand it over to the technician'),(ps[2],'Created by User','Hand it over to who made the request')):
        n=f.add(p,ACTION,nm,action='2',ws=AC); f.set(n,{'appId':AC,'appType':1,'actionId':'2','selectNodeId':I['o'],'executeType':0,'fields':hand[q]})
    f.show(); f.publish(['Move it','Hand it','technician','No','Yes','same person','Who does it',''],'the to-do is handed over only when it is not for the same person')
except BaseException: f.drop(); raise
