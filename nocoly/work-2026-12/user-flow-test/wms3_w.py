from fixlib import *
import fixlib; _fn=fixlib._fn
import concurrent.futures as cf, collections
W=json.load(open('snap/wfindex.json')); L=ws_id('Lots & Serial Numbers'); C=ws_id('Storage Capacity Lines')
def one(x):
    for k in range(3):
        try: r=(_fn.get_nodes(s,x['id']).get('flowNodeMap') or {}).values(); return x,[(v.get('name'),v.get('actionId'),v.get('appId')) for v in r if v.get('typeId') in (6,13,421) and v.get('appId') in (L,C)],''
        except Exception as e: err=str(e)[:100]; time.sleep(1)
    return x,[],err
E=collections.Counter()
with cf.ThreadPoolExecutor(8) as ex:
    for x,h,e in ex.map(one,[x for x in W if x['on']]):
        if e: E[e]+=1
        if h: print(x['id'],x['ws'],'›',x['name'],x['owner'][:8],[(a,b,'LOT' if c==L else 'CAP') for a,b,c in h])
print(E)
