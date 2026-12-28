"""read-only: dump a workflow (steps, settings, code) into fixes/work/fy/<id>/ and print its tree"""
import sys, os, json, base64
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _clean,_fn,_wf,_ws,_keys,_canon
wid=sys.argv[1]; out=f'{FIX}/work/fy/{wid}'; os.makedirs(out,exist_ok=True)
i=wf_info(wid); print(json.dumps(i,ensure_ascii=False))
raw=_fn.get_nodes(s,wid); rows=[r for r in _fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
det={}
def one(r):
    for k in range(4):
        try:
            d=_fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d) if isinstance(d,dict) else d
            return r['id'],d
        except Exception as e: err=e; time.sleep(.6*(k+1))
    raise err
with cf.ThreadPoolExecutor(5) as ex: det=dict(ex.map(one,rows))
json.dump(dict(info=i,raw=raw,rows=rows,det=det),open(out+'/all.json','w'),ensure_ascii=False)
for r in rows:
    print('  '*r['depth']+f"- {r['name']} ({r['type_name']}{' '+str(r['action']) if r.get('action') else ''}) {r['id']}")
    d=det[r['id']]
    if r['type']==CODE:
        c=d.get('code') or ''
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        open(f"{out}/{r['id']}.js",'w').write(c)
