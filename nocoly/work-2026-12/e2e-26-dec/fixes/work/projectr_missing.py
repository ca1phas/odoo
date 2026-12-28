"""Which workflow writes what another one waits for, but may not start it?   projectr_missing.py <worksheet name> …      read live, only the worksheets named"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_wf
W=[w for w in json.load(open('snap/wfindex.json')) if w.get('on') in(True,'True')]; names=sys.argv[1:]; SH={n:Sheet(n) for n in names}; id2={v.id:k for k,v in SH.items()}
def read(w):
    try: raw=_fn.get_nodes(s,w['id'])
    except Exception: return None
    t=json.dumps(raw); 
    if not any(i in t for i in id2): return None
    o=dict(id=w['id'],name=w['name'],w=[],start=None,made=[])
    for r in _fn.summarize_flow_nodes(raw,w['id'])['nodes']:
        if r.get('detached'): continue
        if r['type']==START:
            d=_fn.get_node_detail(s,w['id'],r['id'],START); d=d.get('data',d)
            if d.get('appId') in id2 and str(d.get('triggerId')) in('1','2','4'): o['start']=(d['appId'],str(d['triggerId']),d.get('assignFieldIds') or [])
        elif r['type'] in(ACTION,MANY):
            d=_fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d); a=str(r.get('action') or d.get('actionId'))
            if d.get('appId') in id2 and a in('1','2','20','21','23','412','413','410'): (o['made'] if a in('1','21','410') else o['w']).append((d['appId'],r['name'],[x.get('fieldId') for x in d.get('fields') or []]))
    if not o['start'] and not o['w'] and not o['made']: return None
    c=_wf.get_process_config(s,w['id']); o['type'],o['list']=c.get('triggerType'),c.get('processIds') or []; return o
with cf.ThreadPoolExecutor(8) as ex: R=[x for x in ex.map(read,W) if x]
json.dump(R,open(f'fixes/work/projectr_missing.{"_".join(names).replace(" ","")}.json','w'),ensure_ascii=False)
wait=[x for x in R if x['start']]; say(len(R),'workflows read;',len(wait),'start on',names)
for o in R:
    if o['type'] in(None,0) or not(o['w'] or o['made']): continue
    miss={}
    for t in wait:
        if t['id']==o['id'] or t['id'] in o['list']: continue
        ws,tr,fl=t['start']; F={c['controlId']:c['controlName'] for c in SH[id2[ws]].controls}
        hit=sorted({F.get(f,f) for a,n,l in o['w'] if a==ws and tr in('2','4') for f in l if f in fl}|({'(made)'} if tr in('1','2') and any(a==ws for a,_,_ in o['made']) else set()))
        if hit: miss[t['name']]=hit
    if miss: say('##',o['id'],o['name'][:80],'type',o['type'],'list',len(o['list'])); [say('     may not start:',n[:88],'|',h[:5]) for n,h in miss.items()]
