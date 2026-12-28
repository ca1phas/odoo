#!/usr/bin/env python3
"""read only: a workflow's steps with their settings, short.  crmr_show.py <wf id> [step name part …] [--full]"""
import sys,json,base64,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s,_fn,_clean,wf_info,CODE
full='--full' in sys.argv; a=[x for x in sys.argv[1:] if not x.startswith('--')]; wid=a[0]; want=[x.lower() for x in a[1:]]
i=wf_info(wid); print(f"## {i['name']} [{'on' if i['on'] else 'OFF'}] status {i['status']} live since {i['last']} by {i['by']} version {i['version']}")
raw=_fn.get_nodes(s,wid); rows=[r for r in _fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
def one(r):
    d=_fn.get_node_detail(s,wid,r['id'],r['type']); return r['id'],_clean(d.get('data',d))
det=dict(cf.ThreadPoolExecutor(6).map(one,rows))
SKIP={'nodeId','flowNodeType','selectNodeName','isException','resultTypeId','iconName','iconColor','appTypeName','actionId_','fullName','avatar','companyId','processId','appType','headIcon','type','typeId','userLevel','processConfigInfo','controlsStr'}
def short(o,depth=0):
    if isinstance(o,dict): return {k:short(v,depth+1) for k,v in o.items() if k not in SKIP and v not in (None,'',[],{},False)}
    if isinstance(o,list): return [short(x,depth+1) for x in o]
    return o
for r in rows:
    print('  '*r['depth']+f"- {r['name']} ({r['type_name']}{' '+str(r['action']) if r.get('action') else ''}) {r['id']}")
    if want and not any(w in (r['name'] or '').lower() or w==r['id'] for w in want): continue
    if not want and not full: continue
    d=short(det[r['id']]); d.pop('name',None)
    code=d.pop('code',None)
    if code:
        try: code=base64.b64decode(code).decode()
        except Exception: pass
        print('      CODE:\n'+'\n'.join('        '+l for l in code.split('\n')))
    for k,v in d.items(): print('      ',k,':',(v if isinstance(v,str) else json.dumps(v,ensure_ascii=False))[:6000 if full else 1600])
