"""E2E-PRJ-B2: an order that becomes an Upselling Opportunity gives its salesperson a to-do (Odoo: sale.order _create_upsell_activity)"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
import pickle; from fixlib import _fn,_wf
P=f'{UAT}/fixes/salesr/prj_b2.json'; G=json.load(open(P)) if os.path.exists(P) else {}
O=ws_id('Orders'); AC=ws_id('Activities'); AT=ws_id('Activity Types'); CT=ws_id('Contacts'); TODO='3c69999d-1cb7-4fec-93b7-badd1d0e1c2f'
N='Sales - An upselling opportunity gives the salesperson a to-do'
IS='6ab0c5eae54d2a34fa4e8131'; ST='6ab0a847e54d2a34fa4e7b96'; NO='6ab0a141805aef703286cf7f'; SP='6ab0bff27d58b0f449316ae1'; CU='6ab0a141805aef703286cf80'; UP='95b10f68-72da-466f-80e5-1e43d694249e'; SO='df9b6145-8288-489c-b823-e572fd22a5cb'
if 'wid' not in G:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','More was delivered than ordered, so the order became an Upselling Opportunity: its salesperson gets a to-do to agree on the extra quantity with the customer. There is never more than one open to-do of this kind on an order.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); G['wid']=d.get('id') if isinstance(d,dict) else d; json.dump(G,open(P,'w')); say('made',G['wid'])
wid=G['wid']; f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'E2E-PRJ-B2','salesr',set(),set(); f.info=dict(name=N); f._read()
A={c['controlName'].strip():c for c in Sheet('Activities').controls}
def cond(n,name,ntype,act,fid,label,ftype,cid,vals=(),en=0): return {'nodeId':n,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'filedTypeId':ftype,'enumDefault':en,'conditionId':cid,'conditionValues':list(vals)}
def ref(n,name,ntype,act,cid,label): return {'nodeId':n,'nodeName':name,'nodeType':ntype,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sureNodeId':n}
opt=lambda k,v:[{'value':{'key':k,'value':v}}]
st=next(i for i,r in f.nodes.items() if r['type']==0); S0='An order becomes an upselling opportunity'
if len(f.nodes)==1:
    _fn.save_node(s,wid,st,0,{'appId':O,'appType':1,'triggerId':'4','assignFieldIds':[IS],'returns':[],'operateCondition':[[cond(st,S0,0,'',IS,'Invoice Status',11,'9',opt(UP,'Upselling Opportunity')),cond(st,S0,0,'',ST,'Status',11,'9',opt(SO,'Sales Order'))]]},name=S0); f._read()
    def find(after,name,ws,conds):
        n=f.add(after,SEARCH,name,action='406',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[conds(n)]}],'executeType':2}); return n
    t=find(st,'The activity type To-Do',AT,lambda n:[cond(n,'The activity type To-Do',7,'406','rowid','Record ID',2,'1',[{'value':TODO}])])
    c=find(t,'Its customer',CT,lambda n:[cond(n,'Its customer',7,'406','rowid','Record ID',2,'1',[ref(st,S0,0,'',CU,'Customer')])])
    o=find(c,'An open to-do about it already',AC,lambda n:[cond(n,'An open to-do about it already',7,'406',A['Order']['controlId'],'Order',29,'33',[ref(st,S0,0,'','rowid','Record ID')],1),cond(n,'An open to-do about it already',7,'406',A['Status']['controlId'],'Status',11,'9',opt('e57ab284-3be1-44a3-b670-c07a92dabfb4','Scheduled')),cond(n,'An open to-do about it already',7,'406',A['Summary']['controlId'],'Summary',2,'3',[{'value':'Upsell '}])])
    had=set(f.nodes); f.add(o,BRANCH,'Is a to-do needed?',extra={'gatewayType':2,'moveType':2}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2
    con=[[cond(o,'An open to-do about it already',7,'406','rowid','Record ID',2,'8'),cond(t,'The activity type To-Do',7,'406','rowid','Record ID',2,'7'),cond(st,S0,0,'',SP,'Salesperson',26,'7')]]
    f.set(p[0],lambda d:d.update(name='Yes',operateCondition=con,conditions=con)); f.set(p[1],lambda d:d.update(name='No: one is open, or there is nobody to tell',operateCondition=[],conditions=[]))
    G.update(st=st,t=t,c=c,o=o,yes=p[0]); json.dump(G,open(P,'w'))
f._read(); f.show(); print([[(x['filedValue'],x['conditionId'],[short for short in [str(v.get('value') or v.get('controlName'))[:40] for v in x['conditionValues']]]) for x in g] for g in f.d('Yes')['conditions']]); print([[(x['filedValue'],x['conditionId']) for x in g] for q in f.d('An open to-do about it already')['filters'] for g in q['conditions']], [[(x['filedValue'],x['conditionId'],[(v.get('value') or {}).get('value') for v in x['conditionValues']]) for x in g] for g in f.d(st)['operateCondition']])
