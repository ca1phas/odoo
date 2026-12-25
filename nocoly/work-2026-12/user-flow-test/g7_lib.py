from fixlib import *
from fixlib import _ws,_wf,_fn,_clean
import subprocess,base64
W='6b2e0d97e4b29d3f7dda70d1'; L='6aad111de43d174ab374fb5f'; STG='6aacb0f0805aef7032869597'
lw=Sheet('Leads'); F={c['controlId']:c for c in lw.controls}
def fid(n): return n if n in F else lw.c(n)['controlId']
def rows(w): return [r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes'] if not r.get('detached')]
def det(w,i,t): d=_fn.get_node_detail(s,w,i,t); return _clean(d.get('data',d))
def add(w,after,typ,name,cfg=None,action='',ws='',**k):
    had={r['id'] for r in rows(w)}
    _fn.add_node(s,w,typ,after,name=name,action_id=action,app_id=ws,**k)
    fr=[r for r in rows(w) if r['id'] not in had]; r=next(x for x in fr if x['type']==typ)
    if cfg is not None: save(w,r['id'],typ,name,cfg)
    print('+',name,r['id'],[(x['name'],x['id']) for x in fr if x is not r]); return r['id']
def save(w,i,typ,name,cfg): 
    r=_fn.save_node(s,w,i,typ,cfg,name=name); return r
def cond(nid,nt,act,ws_ctrl,cid,vals,name='x'):
    """ws_ctrl: control dict or 'rowid'"""
    rid=ws_ctrl=='rowid'
    return {'nodeId':nid,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':'rowid' if rid else ws_ctrl['controlId'],'filedValue':'Record ID' if rid else ws_ctrl['controlName'],'filedTypeId':2 if rid else ws_ctrl['type'],'enumDefault':0 if rid else ws_ctrl.get('enumDefault',0),**({} if rid or ws_ctrl['type']!=29 else {'sourceType':53}),'conditionId':cid,'conditionValues':vals}
def ref(node,name,ctrl,cname,nt=0,appType=1,act=''): return {'nodeId':node,'nodeName':name,'nodeType':nt,'appType':appType,'actionId':act,'controlId':ctrl,'controlName':cname}
def lit(v): return {'value':v}
def b64(t): return t
def path(w,i,name,conds):
    d=det(w,i,2); d.update(name=name,operateCondition=conds,conditions=conds); _fn.save_node(s,w,i,2,{k:v for k,v in d.items() if k!='name'},name=name); _fn.update_node_name(s,w,i,name)
