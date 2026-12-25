# my own new workflow (never published yet), so it is built with the plain functions
from fixlib import *
from fixlib import _fn,_wf,_clean
WID='6b2df72df628c04aa3dcdd90'; W='6aaa60e17d58b0f44930f052'
rows=lambda:_fn.summarize_flow_nodes(_fn.get_nodes(s,WID),WID)['nodes'];_r0=rows;rows=lambda:[x for x in _r0() if not x.get('detached') and x['type']!=100]
def det(i,t): d=_fn.get_node_detail(s,WID,i,t); return d.get('data',d)
R=rows(); assert len(R)==1,R; st=R[0]['id']; d=_clean(det(st,0)); d.update(appId=W,appType=1,triggerId='4',assignFieldIds=['6b2b999c3c113f177061e133']); _fn.save_node(s,WID,st,0,d,name='A category (never starts by itself)')
print({k:det(st,0).get(k) for k in('appId','triggerId','assignFieldIds')})
_fn.add_node(s,WID,ACTION,st,name='Work out its fields again',action_id='6',app_id=W); n=[r['id'] for r in rows() if r['id']!=st][0]
d=_clean(det(n,ACTION)); d.update(selectNodeId=st,actionId='6',appId=W); _fn.save_node(s,WID,n,ACTION,d,name='Work out its fields again'); x=det(n,ACTION); print({k:x.get(k) for k in('actionId','selectNodeId','appId','fields')})
print(str(_wf.publish(s,WID,True))[:300]); print(wf_info(WID))
change_log(kind='new workflow',id=WID,name='ZZ obsolete – TEST UAT Work out the category accounts once',finding='MASTER-B7',lane='finance',what='Used once to recalculate the new helper fields of the categories',before='')
