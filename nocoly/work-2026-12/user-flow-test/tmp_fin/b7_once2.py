from fixlib import *
from fixlib import _fn,_wf,_clean
WID='6b2df72df628c04aa3dcdd90'; W='6aaa60e17d58b0f44930f052'; ids=json.load(open('tmp_fin/b7_ids.json'))
n=[r['id'] for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,WID),WID)['nodes'] if r['name']=='Work out its fields again'][0]
def det(i,t): d=_fn.get_node_detail(s,WID,i,t); return d.get('data',d)
by={c['controlId']:c for c in Sheet('Product Categories').controls}
order=[ids[k][i] for k in ids for i in (0,2,1)]
d=_clean(det(n,ACTION)); d['fields']=[{'fieldId':i,'type':by[i]['type'],'fieldValue':'','fieldValueId':'','nodeId':''} for i in order]; _fn.save_node(s,WID,n,ACTION,d,name='Work out its fields again')
print([x['fieldId'] for x in det(n,ACTION)['fields']]); r=_wf.publish(s,WID,True); print(r.get('isPublish') if isinstance(r,dict) else r, str(r)[:200])
