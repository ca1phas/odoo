import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from crmnew import *
from hap_cli.core import workflow as _wf, flow_node as _fn
def reopen(wid,finding='CRM-G2',lane='crm'):
    lock(wid,finding,lane); f=mk(wid,finding); f.lane=lane; f.st=next(i for i,x in f.nodes.items() if x['type']==START); return f
def codestep(f,after,name,inputs,code,test):
    """a code step with its results defined by a run of its own code"""
    n=f.add(after,CODE,name,action='102')
    d={'actionId':'102','code':code,'inputDatas':[{'name':k,'value':v} for k,v in inputs.items()],'maxRetries':1,'testMap':test}
    f.set(n,d); g=_fn.get_node_detail(s,f.wid,n,CODE); g=g.get('data',g)
    r=_fn.test_code(s,f.wid,n,g['code'],[{'name':k,'value':test.get(k,''),'type':None} for k in inputs],action_id='102')
    g=_fn.get_node_detail(s,f.wid,n,CODE); g=g.get('data',g); say('  results:',[(c['controlId'],str(c.get('value'))[:200]) for c in g.get('controls') or []]); f._read(); return n
def pub(f,on=True):
    ok,t=f.check(); print('valid',ok, '' if ok else t[:600])
    if ok: r=_wf.publish(s,f.wid,on); print('published',(r or {}).get('isPublish'))
    unlock(f.wid)
def fv(fid,ty,node,nty,src,srcname,action='',ws='',at=1,**k):
    """a field that takes the value of another step's field"""
    return {'fieldId':fid,'type':ty,'nodeAppType':at,'nodeAppId':ws,'nodeId':node,'sureNodeId':node,'nodeTypeId':nty,'nodeActionId':action,'fieldValueId':src,'fieldValueName':srcname,'fieldValue':'',**k}
