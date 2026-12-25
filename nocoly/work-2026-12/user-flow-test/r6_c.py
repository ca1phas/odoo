import r5_new as N
from r5_new import *
from fixlib import _fn
N.LANE='finance'; W='6b2e29d6ffa867db91768ca8'; CN='6ad9e5b04c214f5981bdde03'
d=_fn.get_node_detail(s,CN,'6ad9e5ca8f86b28656c73a1c',6); d=d.get('data',d); print(json.dumps(d['fields'],ensure_ascii=False)[:900])
f=mk(W,'FIN-B7'); print(json.dumps(f.d('Clear the form for next time')['fields'])[:900])
def ch(d):
  for x in d['fields']:
    x['isClear']=True
    if x['type']==36: x['fieldValue']='0'; x['isClear']=False
f.set('Clear the form for next time',ch); print([(x['fieldName'],x['fieldValue'],x['isClear']) for x in f.d('Clear the form for next time')['fields']])
