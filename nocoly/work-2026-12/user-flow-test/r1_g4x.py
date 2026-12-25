from fixlib import *
F=json.load(open('r1_g4.json')); I=F['ids']; AC=ws_id('Activities')
Q={c['controlName']:c for c in Sheet('Maintenance Requests').controls}; A={c['controlName'].strip():c for c in Sheet('Activities').controls}
f=Flow(F['wid'],'SVC-G4','service')
try:
    y=[i for i,r in f.nodes.items() if r['name']=='Yes'][0]; fork=f.id('Who does it?')
    dt=f.d('Move it to the day and the technician'); due=[x for x in dt['fields'] if x['fieldId']==A['Due Date']['controlId']]
    n=f.add(y,ACTION,'Move it to the day',action='2',ws=AC); f.set(n,{'appId':AC,'appType':1,'actionId':'2','selectNodeId':I['o'],'executeType':0,'fields':due})
    ps=[r['id'] for r in f.rows if r['type']==PATH and r['name'] in('The technician','Nobody yet')][:2]; print([f.nodes[p]['name'] for p in ps])
    def cond(q): return {'nodeId':I['o'],'nodeName':'Its open to-do','nodeType':7,'appType':1,'actionId':'406','filedId':A['Assigned To']['controlId'],'filedValue':'Assigned To','filedTypeId':26,'enumDefault':0,'conditionId':'10','conditionValues':[{'nodeId':I['r'],'nodeName':'The request now','nodeType':7,'appType':1,'actionId':'406','controlId':Q[q]['controlId'],'controlName':q,'sureNodeId':I['r']}]}
    def e(nm,q,cid):
        def g(d):
            c=[[{'nodeId':I['r'],'nodeName':'The request now','nodeType':7,'appType':1,'actionId':'406','filedId':Q['Technicians']['controlId'],'filedValue':'Technicians','filedTypeId':26,'enumDefault':0,'conditionId':cid,'conditionValues':[]},cond(q)]]
            d.update(name=nm,operateCondition=c,conditions=c)
        return g
    f.set(ps[0],e('Another technician','Technicians','7')); f.set(ps[1],e('No technician, so who made the request','Created by User','8'))
    from fixlib import _fn
    _fn.add_node(s,f.wid,PATH,fork,name='The same person'); f._read()
    for old,new in (('Move it to the day and the technician','Hand it over to the technician'),('Move it to the day and who made the request','Hand it over to who made the request')):
        f.set(old,lambda d:d.update(name=new,fields=[x for x in d['fields'] if x['fieldId']==A['Assigned To']['controlId']]))
    f.show(); f.publish(['Move it','Hand it','The technician','Nobody yet','Another tech','No technician','same person','Who does it',''],'hands the to-do over only when the person really changes')
except BaseException: f.drop(); raise
