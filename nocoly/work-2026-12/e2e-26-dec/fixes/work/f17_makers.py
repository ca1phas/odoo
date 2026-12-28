"""read-only: every live workflow that makes a record of Invoices, with its line steps"""
import sys,json,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
W=[w for w in json.load(open(UAT+'/snap/wfindex.json')) if w.get('on')]; INV='6aa90facf363582dd37a62f7'
def get(w):
    for k in range(4):
        try: r=s.workflow_call('flowNode/get',{'processId':w['id']},method='GET'); r=r.get('data') or r; return w,r.get('flowNodeMap') or {}
        except Exception as e: time.sleep(1+k)
    return w,None
bad=0; out=[]
with cf.ThreadPoolExecutor(12) as ex:
    for w,m in ex.map(get,W):
        if m is None: bad+=1; continue
        mk=[n for n in m.values() if n.get('typeId')==6 and str(n.get('actionId'))=='1' and n.get('appId')==INV]
        if mk: out.append((w['ws'],w['name'][:70],w['id'],[n['name'][:40] for n in mk],[n['name'][:44] for n in m.values() if n.get('typeId')==16][:9]))
for o in sorted(out): print(' | '.join(map(str,o))[:330])
print(len(W),'read,',bad,'not read,',len(out),'make a document')
