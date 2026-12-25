import json,concurrent.futures as cf
from fixlib import *
from fixlib import _fn
A=ws_id('Activities'); D='6ab0cfb1e54d2a34fa4e8286'
W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
def one(w):
    out=[]
    try:
        raw=_fn.get_nodes(s,w['id']); js=json.dumps(raw)
        if A not in js: return w,[]
        for r in _fn.summarize_flow_nodes(raw,w['id'])['nodes']:
            if r['type'] in (6,14,13,16) :
                d=_fn.get_node_detail(s,w['id'],r['id'],r['type'])
                if d.get('appId')==A and str(d.get('actionId'))=='1':
                    f=[x for x in d.get('fields',[]) if x.get('fieldId')==D]; out.append((r['name'],[(x.get('fieldValue'),x.get('fieldValueId'),x.get('nodeName')) for x in f]))
    except Exception as e: return w,['ERR '+str(e)[:80]]
    return w,out
with cf.ThreadPoolExecutor(14) as ex:
    n=0
    for w,h in ex.map(one,W):
        n+=1
        if h: print(w['id'],w['ws'],'›',w['name'],h)
print(n)
