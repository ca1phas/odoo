"""read-only: which workflows make or post documents on Invoices, and may they start 'What the customer of an invoice owes' (6b2ad3e9)?"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn
D=json.load(open('tmp/salesr/nodes.json')); INV=ws_id('Invoices'); T='6b2ad3e9fde3866cd880e457'
w=Sheet('Invoices'); ST=[c for c in w.controls if c['controlName']=='Status' and c['type'] in(9,11)][0]['controlId']; CU=[c for c in w.controls if c['controlName']=='Customer / Vendor' and c['type']==29][0]['controlId']
jobs=[(i,n) for i,x in D.items() if isinstance(x['nodes'],list) and x['on'] for n in x['nodes'] if n['app']==INV and n['type'] in (6,7,13) and str(n['action']) in ('1','2','412','421','413','3')]
def one(j):
    i,n=j
    try: d=_fn.get_node_detail(s,i,n['id'],n['type']); d=d.get('data',d)
    except Exception as e: return i,n,None
    f={x['fieldId']:x for x in d.get('fields') or []}; g=lambda k:f.get(k) and (f[k].get('fieldValue') or f[k].get('nodeName') or ('CLEAR' if f[k].get('isClear') else ''))
    return i,n,(g(ST),g(CU))
def conf(i):
    c=s.workflow_call('process/getProcessConfig',{'processId':i},method='GET'); return i,c.get('data',c)
with cf.ThreadPoolExecutor(8) as ex: r=list(ex.map(one,jobs))
hit={}
for i,n,v in r:
    if v is None: hit.setdefault(i,[]).append(n['name']+' ?'); continue
    if str(n['action'])=='1' or v[0] or v[1]: hit.setdefault(i,[]).append(f"{n['name']} [{n['action']}] status={str(v[0])[:8]}")
with cf.ThreadPoolExecutor(8) as ex: C=dict(ex.map(conf,hit))
for i in hit:
    c=C[i]; tt=c.get('triggerType'); ok= tt==0 or (tt==1 and T in (c.get('processIds') or [])); print('ok ' if ok else 'NO ',tt,len(c.get('processIds') or []),i,D[i]['name'],'|',' ; '.join(hit[i])[:200])
