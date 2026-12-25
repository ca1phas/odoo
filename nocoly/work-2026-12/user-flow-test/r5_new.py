from fixlib import *
from fixlib import _fn,_wf
LANE='service'
def newflow(name,desc,finding,start,sname):
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-n',name,'-a',APP,'--type','worksheet','-d',desc],capture_output=True,text=True)
    if r.returncode: raise Stop(r.stdout+r.stderr)
    d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') or d.get('processId') if isinstance(d,dict) else d; say('created',wid)
    lock(wid,finding,LANE); f=mk(wid,finding); st=next(i for i,x in f.nodes.items() if x['type']==START)
    _fn.save_node(s,wid,st,START,{'returns':[],'appType':1,**start(st)},name=sname); _fn.update_node_name(s,wid,st,sname); f._read(); f.st=st
    d=f.det[st]; say('start',{k:d.get(k) for k in('appId','triggerId','assignFieldIds')},json.dumps(d.get('operateCondition') or d.get('conditions'))[:300]); return f
def mk(wid,finding):
    f=Flow.__new__(Flow); f.wid=wid; f.finding=finding; f.lane=LANE; f.info=wf_info(wid); f.before={}; f.added=set(); f.replaced=set(); f.backup='new'; f._read(); return f
def cond(node,ntype,fid,fname,ftype,cid,vals=(),action='',enum=0):
    return {'nodeId':node,'nodeType':ntype,'appType':1,'actionId':action,'filedId':fid,'filedValue':fname,'sourceType':0,'filedTypeId':ftype,'enumDefault':enum,'conditionId':cid,'conditionValues':list(vals)}
def ref(node,ntype,cid,cname,action=''): return {'nodeId':node,'nodeType':ntype,'appType':1,'actionId':action,'controlId':cid,'controlName':cname,'sourceType':0,'sureNodeId':node}
def search(f,after,name,ws,conds,sorts=None):
    q=f.add(after,SEARCH,name,action='406',ws=ws)
    c=[cond(q,7,*x,action='406') for x in conds]
    f.set(q,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[c]}],'executeType':2,**({'sorts':sorts} if sorts else {})}); return q
def branch(f,after,name,yes,ycond,no):
    b=f.add(after,BRANCH,name,extra={'gatewayType':2}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] in f.added and r['name'] not in f.__dict__.setdefault('named',set())]
    p=[i for i in p if i not in f.__dict__.setdefault('used',set())]; f.used|=set(p)
    f.set(p[0],lambda d:d.update(name=yes,operateCondition=ycond,conditions=ycond)); f.set(p[1],lambda d:d.update(name=no,operateCondition=[],conditions=[])); return p
def finish(f,what,before='(new)'):
    f.show(); ok,t=f.check(); 
    if not ok: raise Stop('cannot be published: '+t[:900])
    r=_wf.publish(s,f.wid,True)
    if not (r or {}).get('isPublish'): raise Stop('refused: '+json.dumps(r,ensure_ascii=False)[:900])
    n=wf_info(f.wid); change_log(kind='new workflow',id=f.wid,name=n['name'],finding=f.finding,lane=LANE,steps=[r['name'] for r in f.rows],what=what,before=before,after=n['version']); unlock(f.wid); say('published',n)
