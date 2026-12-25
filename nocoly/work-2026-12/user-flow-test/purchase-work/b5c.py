import sys
sys.path.insert(0,'.')
import fixlib as F
from fixlib import *
NEW=open('purchase-work/b5.id').read().strip(); MARK='6b2a9df4becccd95cf801147'
def det(w):
    rows=[r for r in F._fn.summarize_flow_nodes(F._fn.get_nodes(s,w),w)['nodes'] if not r.get('detached')]
    return rows,[(r,F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,w,r['id'],r['type'])))) for r in rows]
rm,m=det(MARK); rn,n=det(NEW)
a=next(x for x in m if x[0]['name']=='Its order, when it is confirmed'); b=next(x for x in n if x[0]['name']=='Its order, when it is confirmed')
t0,t1=rm[0]['id'],rn[0]['id']
cfg=json.loads(json.dumps(a[1]).replace(a[0]['id'],b[0]['id']).replace(t0,t1).replace('A line is added or changed','A price or a discount is changed')); cfg.pop('name'); cfg.pop('conditions',None)
F._fn.save_node(s,NEW,b[0]['id'],7,cfg,name='Its order, when it is confirmed')
i=0
for r,d in n:
    if r['type']==2: F._fn.update_node_name(s,NEW,r['id'],['Yes','No'][i]); i+=1
    if r['name']=='They take the new price':
        for f in d['fields']: f.update(fieldValueType='6',nodeTypeId=0)
        c=dict(d); c.pop('name'); F._fn.save_node(s,NEW,r['id'],6,c,name=r['name'])
