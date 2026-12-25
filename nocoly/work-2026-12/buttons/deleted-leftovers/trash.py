"""the deleted buttons of the whole app and what became of their workflows.  Read only."""
import sys,json,time,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import workflow as wf, worksheet as ws
menu=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/snap/menu.json')); W={x['id']:x['name'] for x in menu if x['type']==0}
def get(i):
    for k in range(4):
        try: r=ws.get_buttons(s,i,app_id=APP,status=9); r=r.get('data',r) if isinstance(r,dict) else r; return i,r or []
        except Exception as e: time.sleep(.6*(k+1)); err=e
    return i,[{'name':'ERR '+str(err)[:60],'btnId':''}]
with cf.ThreadPoolExecutor(10) as ex: T={i:l for i,l in ex.map(get,W)}
L=wf.get_process_list(s,APP,page_size=5000); L=L if isinstance(L,list) else L['data']; P={x['id']:x for x in L}; S='/tmp/claude-0/s/904649822862/scratchpad/'; ST={}
for f in('flows.jsonl','flows2.jsonl'):
    for l in open(S+'dates/'+f,encoding='utf-8'):
        o=json.loads(l)
        if o['nodes']: ST[o['id']]=o['nodes'][0]['d'].get('triggerId') or ''
by={v:k for k,v in ST.items() if v}; n=0
for i,l in T.items():
    for b in l:
        n+=1; w=by.get(b.get('btnId')); print(W[i],'|',b.get('name'),b.get('btnId'),'| workflowType',b.get('workflowType'),b.get('workflowId') or '','| its workflow in the list:',(P[w]['name'],P[w]['enabled']) if w and w in P else ('gone or none' if not w else 'gone'),'| deleted',b.get('deleteTime') or b.get('updateTime') or b.get('lastModifyTime') or '')
print(n,'deleted buttons in the trash'); json.dump(T,open(S+'buttons/trash.json','w'),ensure_ascii=False)
