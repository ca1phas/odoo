#!/usr/bin/env python3
"""Every workflow of EMS with the settings of every step → health/wfd/<id>.json (read only; goes on where it stopped; 11 at a time).   dump_wf.py [--new]  --new reads again what was published since"""
import sys,os,json,time,concurrent.futures as cf; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R)
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn, workflow as wf
HEAVY={'appList','controls','flowNodeList','flowNodeAppDtos','addControls','selectNodeObj','relationControls','flowNodeMap','formulaMap','template','smsRelationList','accountList','processList','filedControls'}
s=Session.load('nocoly'); W=json.load(open(f'{R}/snap/workflows.json')); W=W if isinstance(W,list) else W.get('list') or list(W.values()); t0=time.time(); D=f'{R}/health/wfd'
def one(w):
    p=f"{D}/{w['id']}.json"
    if os.path.exists(p): return 0
    for k in range(3):
        try:
            n=fn.get_nodes(s,w['id']); fm=n.get('flowNodeMap') or n; det={}
            for i,v in fm.items():
                if not isinstance(v,dict) or v.get('typeId') is None: continue
                d=fn.get_node_detail(s,w['id'],i,v['typeId']); d=d.get('data',d); det[i]={a:b for a,b in d.items() if a not in HEAVY and b not in (None,'',[],{},False)}
            json.dump(dict(id=w['id'],name=w.get('name'),nodes={i:{a:b for a,b in v.items() if b not in (None,'',[],{},False)} for i,v in fm.items() if isinstance(v,dict)},start=n.get('startEventId'),det=det),open(p+'.t','w'),ensure_ascii=False); os.rename(p+'.t',p); return 1
        except Exception as e: err=repr(e)[:160]; time.sleep(2*(k+1))
    print('not read',w['id'],w.get('name'),err,flush=True); return 0
if __name__=='__main__':
    n=0; todo=[w for w in W if not os.path.exists(f"{D}/{w['id']}.json")]; print(len(W),'workflows,',len(todo),'to read',flush=True)
    with cf.ThreadPoolExecutor(11) as x:
        for k,r in enumerate(x.map(one,todo),1):
            if k%100==0: print(k,int(time.time()-t0),'s',flush=True)
    print('done',len(os.listdir(D)),int(time.time()-t0),'s',flush=True)
