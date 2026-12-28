#!/usr/bin/env python3
"""Every step of every EMS workflow that sends an e-mail (step type 11). Read only.  → health/mailnodes.json"""
import concurrent.futures as cf, json, os, sys, time
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R=os.path.dirname(os.path.abspath(__file__)); s=Session.load('nocoly'); W=json.load(open(f'{R}/snap/wfindex.json'))
def one(w):
    for k in range(4):
        try: n=fn.get_nodes(s,w['id']); n=n.get('data',n); return w,[x for x in (n.get('flowNodeMap') or {}).values() if x.get('typeId') in(11,10)]
        except Exception as e: err=e; time.sleep(.6*(k+1))
    return w,[{'err':repr(err)[:100]}]
t=time.time()
with cf.ThreadPoolExecutor(24) as ex: res=[r for r in ex.map(one,W) if r[1]]
out=[]
for w,ns in res:
    for x in ns:
        if 'err' in x: print('unreadable',w['name'],x['err']); continue
        out.append(dict(wf=w['id'],name=w['name'],ws=w['ws'],module=w['module'],kind=w['kind'],on=w['on'],owner=w['owner'],node=x['id'],step=x.get('name'),type=x.get('typeId'),action=x.get('actionId'),title=x.get('title'),accounts=[a.get('type') for a in x.get('accounts') or []]))
json.dump(out,open(f'{R}/health/mailnodes.json','w'),ensure_ascii=False,indent=1); print(round(time.time()-t),'s',len(out),'mail steps')
for o in out: print(o['module'],'|',o['ws'],'›',o['name'],'| on' if o['on'] else '| OFF','| step',o['step'],o['type'],'|',str(o['title'])[:80],'|',o['owner'],'|',o['wf'],o['node'])
