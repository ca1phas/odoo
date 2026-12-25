import sys
sys.path.insert(0,'.')
import fixlib as F
from fixlib import *
SUBP='6b2a9ecef628c04aa3b05cc8'; NEW=open('purchase-work/b5.id').read().strip()
def det(w):
    rows=[r for r in F._fn.summarize_flow_nodes(F._fn.get_nodes(s,w),w)['nodes'] if not r.get('detached')]
    return rows,{r['name']:(r,F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,w,r['id'],r['type'])))) for r in rows}
ro,o=det(SUBP); rn,n=det(NEW); src,dst=o['Its open operations'],n["The line's open operations"]
trig=[r for r in rn if r['type']==0][0]['id']
cfg=copy.deepcopy(src[1]); old=src[0]['id']; new=dst[0]['id']
blob=json.dumps(cfg).replace(old,new); sub=[r for r in ro if r['type']==0][0]['id']; blob=blob.replace(sub,trig).replace('"Subprocess"','"A price or a discount is changed"').replace('Its open operations',"The line's open operations")
cfg=json.loads(blob); cfg.pop('name',None)
F._fn.save_node(s,NEW,new,dst[0]['type'],cfg,name="The line's open operations")
F._fn.update_node_name(s,NEW,trig,'A price or a discount is changed')
