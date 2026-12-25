import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib as F
def det(w,name):
    r=next(x for x in F._fn.summarize_flow_nodes(F._fn.get_nodes(s,w),w)['nodes'] if x['name']==name); return r,F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,w,r['id'],r['type'])))
r,d=det('6b2875b4ffa867db91d3415e','The nearest stock rule for its route')
print(json.dumps(d.get('sorts'))[:500]); print(len(d['filters']),[ (b['spliceType'],[[ (c['filedId'][-4:],c['conditionId']) for c in g] for g in b['conditions']]) for b in d['filters']])
for n in ('The stock rules into this location','The stock rule that buys into its location','The stock rule that manufactures into its location'):
    r,d=det('6b283752becccd95cfd2b1ac',n); print(n,json.dumps(d.get('sorts'))[:200],[ (b['spliceType'],[[ (c['filedId'][-4:],c['conditionId'],[(v.get('controlId'),(v.get('value') or {}) if isinstance(v.get('value'),(dict,str)) else '') for v in c['conditionValues']]) for c in g] for g in b['conditions']]) for b in d['filters']])
