import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp')
from rl import *
from fixlib import _fn,_wf,_ws
WO='6b29326260452c88e554ae56'; MO='6b200bba6833155b66a63a2e'
WF={k:'6b29326260452c88e554'+v for k,v in dict(name='ae61',status='ae62',mo='ae63',wc='ae65',op='ae67',seq='ae69',qty='ae6a',exp='ae6b',real='ae6c',since='ae6d',start='ae6e',end='ae6f').items()}
WAIT='bed09e0c'; 
def optkeys(ws,cname):
    i=ctrls(ws); i=i.get('data',i); c=[c for c in i['template']['controls'] if c['controlName']==cname][0]; return {o['value']:o['key'] for o in c['options'] if not o.get('isDeleted')}
NT={0:('' ,1),6:('20',1),7:('406',1),13:('400',1),14:('102',12)}
def val(node,name,ntype,ctrl='rowid',cname='Record ID',action=None): return {'nodeId':node,'nodeName':name,'nodeType':ntype,'appType':NT[ntype][1],'actionId':NT[ntype][0] if action is None else action,'controlId':ctrl,'controlName':cname,'sourceType':0,'value':None,'type':None}
def opt(k,v): return {'value':{'key':k,'value':v}}
def cond(node,nname,ntype,action,fid,fname,ftype,cid,vals=()): return {'nodeId':node,'nodeName':nname,'nodeType':ntype,'appType':NT.get(ntype,('',1))[1],'actionId':action,'filedId':fid,'filedValue':fname,'filedTypeId':ftype,'enumDefault':1 if ftype==29 else 0,'conditionId':str(cid),'conditionValues':list(vals)}
def search(f,after,name,ws,conds,sorts=(),action='406'):
    t=SEARCH if action=='406' else MANY
    q=f.add(after,t,name,action=action,ws=ws)
    f.set(q,{'appId':ws,'appType':1,'actionId':action,'executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(q,name,t,action,*c) for c in conds]]}],'sorts':[{'controlId':a,'isAsc':b} for a,b in sorts]}); return q
def branch(f,after,name,yes,condyes,no,move=False):
    """returns (yes path, no path); move: the steps below go into the no path"""
    b=f.add(after,BRANCH,name,extra={'gatewayType':2,'moveType':1 if move else 2}); f._read(); m=f.raw['flowNodeMap']; ps=m[b]['flowIds']
    hold=[p for p in ps if m[p].get('nextId') not in (None,'','99')]
    print('   paths',[(p,m[p].get('nextId')) for p in ps])
    first=ps[0]; sec=ps[1]
    if move and hold: sec=hold[0]; first=[p for p in ps if p!=sec][0]
    f.set(first,lambda d:d.update(name=yes,operateCondition=condyes,conditions=condyes)); f.set(sec,lambda d:d.update(name=no)); return first,sec
def write(f,after,name,ws,sel,fields):
    n=f.add(after,ACTION,name,action='2',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'2','selectNodeId':sel,'fields':fields}); return n
