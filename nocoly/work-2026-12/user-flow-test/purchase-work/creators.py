from fixlib import *
from fixlib import _fn
import sys
W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]; tgt=sys.argv[1]
def one(w):
    try: raw=json.dumps(_fn.get_nodes(s,w['id']))
    except Exception as e: return
    if tgt not in raw: return
    d=json.loads(raw); hit=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('appId')==tgt and x.get('typeId') in (6,'6') : hit.append((x.get('name'),x.get('actionId')))
            for v in x.values(): walk(v)
        elif isinstance(x,list): [walk(v) for v in x]
    walk(d); hit=[h for h in hit if h[1] in ('1',1)]
    if hit: print(w['id'],w['ws'],'›',w['name'],hit)
with cf.ThreadPoolExecutor(16) as ex: list(ex.map(one,W))
