import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _fn,_wf,_clean
def det(w,n,t):
    d=_fn.get_node_detail(s,w,n,t); d=d.get('data',d); return _clean(d)
def look(w,names):
    for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']:
        if x['name'] in names: print('##',x['name'],x['id'],json.dumps(det(w,x['id'],x['type']),ensure_ascii=False)[:1500])
if __name__=='__main__':
    look('6b2b76e4f628c04aa346711e',['The goods they take'])
    look('6b10cb2537de72479dc8ce27',['What still comes in','Work out their numbers','Did a figure move?','Yes'])
