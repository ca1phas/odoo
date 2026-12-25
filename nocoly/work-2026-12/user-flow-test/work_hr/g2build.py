import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _fn
EM=ws_id('Employees'); CO=ws_id('Contacts'); N='Employees - The work contact follows the work email and phone'
IDF=f'{UAT}/work_hr/g2.id'
WC,WE,WP,AC='6b202bb2e65be97d24838e6f','6b202bb2e65be97d24838e6c','6b202bb2e65be97d24838e6d','6b202bb2e65be97d24838e7a'
if not os.path.exists(IDF):
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When the work email or work phone of an employee changes, the work contact gets the new one. A contact shared with another active employee is left as it is.'],capture_output=True,text=True)
    print(r.stdout[:300],r.stderr[:500]); d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') if isinstance(d,dict) else d; open(IDF,'w').write(wid)
    change_log(kind='new workflow',id=wid,name=N,finding='HR-G2',lane='hr',what='work contact follows work email and phone',before='did not exist: switch it off to go back')
wid=open(IDF).read().strip(); lock(wid,'HR-G2','hr')
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'HR-G2','hr',set(),set(); f.info=dict(name=N); f._read()
st=next(i for i,r in f.nodes.items() if r['type']==0); SN='The work email or work phone of an employee changes'
g=lambda nid,nn,nt,act,fid,fn_,t,cond,vals=(),en=0:{'nodeId':nid,'nodeName':nn,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':fn_,'filedTypeId':t,'enumDefault':en,'conditionId':cond,'conditionValues':list(vals)}
v=lambda nid,nn,nt,fid,fn_:{'nodeId':nid,'nodeName':nn,'nodeType':nt,'appType':1,'controlId':fid,'controlName':fn_,'sureNodeId':nid}
if len(f.nodes)==1:
    con=[[g(st,SN,0,'',WC,'Work Contact',29,'31',en=1)]]
    _fn.save_node(s,wid,st,0,{'appId':EM,'appType':1,'triggerId':'4','assignFieldIds':[WE,WP],'operateCondition':con,'returns':[]},name=SN); _fn.update_node_name(s,wid,st,SN); f._read()
    q=f.add(st,SEARCH,'Another active employee with this contact',action='406',ws=EM); QN='Another active employee with this contact'
    f.set(q,{'appId':EM,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[g(q,QN,7,'406',WC,'Work Contact',29,'33',[v(st,SN,0,WC,'Work Contact')],1),g(q,QN,7,'406',AC,'Active',36,'29'),g(q,QN,7,'406','rowid','Record ID',2,'2',[v(st,SN,0,'rowid','Record ID')])]]}]})
    k=f.add(q,SEARCH,'The work contact',action='406',ws=CO); KN='The work contact'
    f.set(k,{'appId':CO,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[g(k,KN,7,'406','rowid','Record ID',2,'1',[v(st,SN,0,WC,'Work Contact')])]]}]})
    b=f.add(k,BRANCH,'Is it only theirs?',extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['type']==PATH]
    c1=[[g(q,QN,7,'406','rowid','Record ID',2,'8'),g(k,KN,7,'406','rowid','Record ID',2,'7')]]
    f.set(p[0],lambda d:d.update(name='Yes',operateCondition=c1,conditions=c1)); f.set(p[1],lambda d:d.update(name='Shared or gone: leave it',operateCondition=[],conditions=[]))
    old=set(f.nodes)
    b2=f.add(p[0],BRANCH,'Which of the two are filled in?',extra={'gatewayType':1}); p2=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in old]
    for pid,fid,nm,t,cf_,ct,un in ((p2[0],WE,'Work Email',5,'6aa8a452f363582dd37a50d9',5,'The new email on the contact'),(p2[1],WP,'Work Phone',2,'6aa8a452f363582dd37a50da',3,'The new phone on the contact')):
        cc=[[g(st,SN,0,'',fid,nm,t,'7')]]
        f.set(pid,lambda d:d.update(name=f'{nm} is filled in',operateCondition=cc,conditions=cc))
        u=f.add(pid,ACTION,un,action='2',ws=CO)
        f.set(u,{'appId':CO,'appType':1,'actionId':'2','selectNodeId':k,'executeType':0,'fields':[{'fieldId':cf_,'type':ct,'enumDefault':0,'nodeAppType':1,'nodeAppId':EM,'nodeId':st,'sureNodeId':st,'fieldValueId':fid,'fieldValueType':str(t),'fieldValue':'','nodeName':SN,'fieldValueName':nm,'nodeTypeId':0}]})
f.show()
for i,r in f.nodes.items(): print(r['name'],json.dumps(f.det[i].get('operateCondition') or f.det[i].get('conditions') or f.det[i].get('filters') or f.det[i].get('fields'),ensure_ascii=False)[:0], f.det[i].get('triggerId'),f.det[i].get('assignFieldIds'),f.det[i].get('selectNodeId'))
r=subprocess.run(['hap','--profile','nocoly','workflow','validate',wid,'-a',APP],capture_output=True,text=True); print(r.stdout[-400:],r.stderr[-300:])
