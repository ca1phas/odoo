import sys,json
from fixlib import *
from fixlib import _fn,_wf,_ws,_clean,_canon
# read-only dump of step settings: wms_f.py <wf> <step> ...
def dump(w, names):
    raw=_fn.get_nodes(s,w); rows=[r for r in _fn.summarize_flow_nodes(raw,w)['nodes'] if not r.get('detached')]
    for n in names:
        l=[r for r in rows if r['id']==n or r['name']==n] or [r for r in rows if n.lower() in (r['name'] or '').lower()]
        for r in l:
            d=_fn.get_node_detail(s,w,r['id'],r['type']); d=_clean(d.get('data',d))
            c=d.pop('code',None)
            for k in ('controls','fields','formulaMap','flowNodeMap','appList'): 
                if k in d and len(json.dumps(d[k]))>3000: d[k]='…'+str(len(json.dumps(d[k])))
            print('##',r['name'],r['id'],r['type_name']); print(json.dumps(_canon(d),ensure_ascii=False)[:int(LIM)])
            if c:
                try: c=base64.b64decode(c).decode()
                except Exception: pass
                print('--code\n'+c)
LIM=2500
dump(sys.argv[1],sys.argv[2:])
