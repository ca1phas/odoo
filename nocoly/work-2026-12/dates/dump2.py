import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
import threading,time
OUT='/tmp/claude-0/s/904649822862/scratchpad/dates/flows2.jsonl'; have=set()
if os.path.exists(OUT):
    for l in open(OUT,encoding='utf-8'):
        try: have.add(json.loads(l)['id'])
        except Exception: pass
L=[]; seen=set()
for page in range(1,60):
    r=_wf.get_process_list(s,APP,page_index=page,page_size=100) if 'page_index' in _wf.get_process_list.__code__.co_varnames else _wf.get_process_list(s,APP)
    r=r.get('data',r) if isinstance(r,dict) else r; r=r.get('list',r) if isinstance(r,dict) else r
    new=[x for x in r if x['id'] not in seen]; seen|={x['id'] for x in new}; L+=new
    if not new: break
print('workflows',len(L),'already copied',len(have),flush=True); json.dump(L,open('/tmp/claude-0/s/904649822862/scratchpad/dates/list.json','w'),ensure_ascii=False)
lock_=threading.Lock(); f=open(OUT,'a',encoding='utf-8'); n=[0,0]; t0=time.time(); DROP=HEAVY|{'controls'}
def det(w,r):
    for k in range(5):
        try:
            d=_fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d) if isinstance(d,dict) else {}; return {k:v for k,v in d.items() if (k not in DROP or (k=='controls' and r['type']==14)) and v not in(None,'',[],{})}
        except Exception as e: err=e; time.sleep(.6*(k+1))
    return {'unreadable':str(err)[:200]}
def one(x):
    w=x['id']
    for k in range(5):
        try: raw=_fn.get_nodes(s,w); break
        except Exception as e: err=e; time.sleep(.6*(k+1))
    else: return w,{'unreadable':str(err)[:200]}
    rows=[r for r in _fn.summarize_flow_nodes(raw,w)['nodes'] if not r.get('detached') and r['type']!=100]
    o={'id':w,'name':x.get('name'),'on':x.get('enabled'),'nodes':[{'id':r['id'],'type':r['type'],'name':r['name'],'d':det(w,r)} for r in rows]}
    with lock_: f.write(json.dumps(o,ensure_ascii=False)+'\n'); f.flush(); n[0]+=1; n[1]+=len(rows); (n[0]%100==0) and print(n[0],'workflows',n[1],'steps',round(time.time()-t0),'s',flush=True)
    return w,None
todo=[x for x in L[::-1][:760] if x['id'] not in have]
with cf.ThreadPoolExecutor(14) as ex: bad=[r for r in ex.map(one,todo) if r[1]]
print('done',n,round(time.time()-t0),'s','unreadable',bad[:5],flush=True)
