from fixlib import *
from fixlib import _fn, _wf, _clean
import sys
SM=ws_id('Stock Moves'); SML=ws_id('Stock Move Lines'); LP='6ac3239c0e590eb436fe2de8'; MP='6ac322a60e590eb436fe2d9b'; MV='6ac327555e337edf2bf1bfac'; ST='6ac3239c0e590eb436fe2dec'
def rows(w): return _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']
def det(w,i,t): d=_fn.get_node_detail(s,w,i,t); return _clean(d.get('data',d))
SRC='6b0f849f38872fd0e367105b'; src=[det(SRC,r['id'],13) for r in rows(SRC) if r['name']=='Lines of 0 are not needed'][0]
conds=src['filters'][0]['conditions'][0]; mv=[c for c in conds if c['filedId']==MV][0]; sts=[c for c in conds if c['filedId']==ST]
print('status conditions',[(c['conditionId'],[(v.get('value') or {}).get('value') for v in c['conditionValues']]) for c in sts])
assert sts and all(c['conditionId']=='10' for c in sts)
def bulk(w,after,name,field):
    _fn.add_node(s,w,13,after,name=name,action_id='412',app_id=SML); r=[x for x in rows(w) if x['name']==name][0]; nid=r['id']; start=rows(w)[0]
    cc=copy.deepcopy([mv]+sts)
    for c in cc: c.update(nodeId=nid,nodeName=name,actionId='412')
    cc[0]['conditionValues'][0].update(nodeId=start['id'],nodeName=start['name'],controlId='rowid')
    cfg={'appId':SML,'appType':1,'actionId':'412','filters':[{'spliceType':1,'conditions':[cc]}],'fields':[field(start['id'])],'executeType':2}
    _fn.save_node(s,w,nid,13,cfg,name=name); g=det(w,nid,13); print(name,json.dumps(g['fields'])[:420]); print('  conds',[(c['filedId'][-4:],c['conditionId']) for c in g['filters'][0]['conditions'][0]])
    return nid
hap=lambda *a: subprocess.run(['hap','--profile','nocoly',*a],capture_output=True,text=True)
if 'event' in sys.argv:
    N='Inventory - Picked of an operation goes to its detailed lines'
    r=hap('--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','When Picked is ticked or unticked on an operation, its detailed lines follow.'); d=json.loads(r.stdout); d=d.get('data',d); w=d.get('id') if isinstance(d,dict) else d; print('WID',w)
    open('w2_pick.id','w').write(w); st=rows(w)[0]
    det0=det(w,st['id'],0); cfg={'appId':SM,'appType':1,'triggerId':'4','assignFieldIds':[MP],'operateCondition':[],'returns':[]}
    print('start now',{k:v for k,v in det0.items() if k in('triggerId','appId','appType','assignFieldIds')})
    _fn.save_node(s,w,st['id'],0,cfg,name='Picked is changed'); print({k:det(w,st['id'],0).get(k) for k in('triggerId','appId','assignFieldIds')})
    bulk(w,st['id'],'Its detailed lines follow',lambda n:{'fieldId':LP,'type':36,'enumDefault':0,'nodeAppType':1,'nodeId':n,'nodeAppId':SM,'fieldValueId':MP,'fieldValueType':36,'fieldValueName':'Picked','fieldValue':'','nodeTypeId':0,'sureNodeId':n})
    r=hap('workflow','validate',w,'-a',APP); print(r.stdout[-300:],r.stderr[-300:])
