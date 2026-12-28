"""LOST-15: the approvers go over to the new manager in the same run that forgets the former one.   python3 fixes/work/crmr_coach.py [publish]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
EMP='6b202bb1a62994a5e39a4e6f'; USER,PREV='6b202bb2e65be97d24838e75','6b202ccce65be97d24838f11'; OFF,EXP='6b2032336833155b66a6470d','6b20b4f5e65be97d2483ac76'
f=Flow('6b202cd4a7d279fdd1bf4f79','LOST-15',lane='crmr'); st=f.rows[0]['id']; sn=f.rows[0]['name']; m='6b202ce5406cffbe8aa7a752'
def cond(n,name,nt,act,fid,label,ft,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'sourceType':0,'filedTypeId':ft,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def branch(after,name,yes,conds,**x):
    had=set(f.nodes); f.add(after,BRANCH,name,None,extra={'gatewayType':2,**x}); p=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]; g=[r['id'] for r in f.rows if r['id'] not in had and r['type']==BRANCH][0]; assert len(p)==2,p
    f.set(p[0],dict(name=yes,conditions=conds)); f.set(p[1],dict(name='No')); f._read(); return g,p
try:
    S=lambda fid,label,ft,cid,vals=(): cond(st,sn,0,'',fid,label,ft,cid,vals)
    g,p=branch(m,'Was there another manager before?','Yes',[[S(PREV,'Previous Manager Ref',2,'7'),cond(m,'The manager',7,'406',USER,'Related User',26,'7')]])
    N='The manager before'; b=f.add(p[0],SEARCH,N,action='406',ws=EMP)
    f.set(b,{'appId':EMP,'appType':1,'actionId':'406','executeType':2,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[[cond(b,N,7,'406','rowid','Record ID',2,'1',[{'nodeId':st,'nodeName':sn,'nodeType':0,'appType':1,'actionId':'','controlId':PREV,'controlName':'Previous Manager Ref','sourceType':0}])]]}]})
    last=b
    for fid,label,ask in ((OFF,'Time Off Approver','Did that manager approve the time off?'),(EXP,'Expense Approver','Did that manager approve the expenses?')):
        G,q=branch(last,ask,'Yes: the new one does now',[[S(fid,label,26,'7'),cond(b,N,7,'406',USER,'Related User',26,'7'),S(fid,label,26,'9',[{'nodeId':b,'nodeName':N,'nodeType':7,'appType':1,'actionId':'406','controlId':USER,'controlName':'Related User','sourceType':0}])]])
        a=f.add(q[0],ACTION,f"{label}: the new manager's user",action='2',ws=EMP)
        f.set(a,{'appId':EMP,'appType':1,'selectNodeId':st,'actionId':'2','fields':[{'fieldId':fid,'type':26,'enumDefault':0,'nodeAppType':1,'nodeId':m,'nodeAppId':EMP,'fieldValueId':USER,'fieldValueType':'26','fieldValue':'','nodeName':'The manager','fieldValueName':'Related User','nodeTypeId':7,'nodeActionId':'406','sourceType':0,'addType':0,'sureNodeId':m}]}); last=G
    f._read(); f.show(); d=f.diff(quiet=True); say('differs:',{k:v[:3] for k,v in d.items()}); ok,t=f.check(); say('valid',ok,'' if ok else t[:500])
    if 'publish' in sys.argv and ok: assert all(v==['new step'] for v in d.values()),d; f.publish(['Was there another','The manager before','Did that manager','Time Off Approver','Expense Approver','Yes','No'],'The approvers who were the former manager go over to the new one in the same run that then forgets the former one')
    else: f.drop()
except BaseException as e: say(repr(e)[:600]); f.drop(); raise
