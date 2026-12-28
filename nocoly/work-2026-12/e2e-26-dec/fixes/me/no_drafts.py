"""Read-only: every workflow that our lanes changed since a day: is what stands in the editor what runs?   no_drafts.py 12-28"""
import sys; D=sys.argv[1] if len(sys.argv)>1 else '12-28'; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
from hap_cli.core import workflow as W, flow_node as FN
import concurrent.futures as cf,collections
I={}
for l in open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/changes.jsonl'):
    x=json.loads(l)
    if 'workflow' in x['kind'] and str(x.get('at'))>=D: I[x['id']]=x['name']
def one(i):
    for k in range(3):
        try:
            r=W.get_process_by_id(s,i); r=r.get('data',r) if isinstance(r.get('data'),dict) else r; h=W.get_version_history(s,i); h=h if isinstance(h,list) else h.get('data') or h
            return i,r.get('publishStatus'),r.get('enabled'),[ (v['date'][5:16],(v.get('publisher') or {}).get('fullName','')[:14],v.get('isActive') or v.get('active')) for v in h[:2]]
        except Exception as e: err=str(e)[:90]; time.sleep(1)
    return i,'?',None,err
c=collections.Counter()
with cf.ThreadPoolExecutor(6) as ex:
    for i,ps,en,h in ex.map(one,I): c[(ps,en)]+=1; print(i,'publishStatus',ps,'on',en,h,I[i][:60]) if ps!=2 or not en else None
print('workflows changed by us since',D,':',len(I),'| (state, on):',dict(c))
