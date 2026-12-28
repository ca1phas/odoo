"""Orders of the touched lines: stored texts back to what they were, totals compared.   restore_orders.py plan | write"""
import sys; mode=sys.argv[1]; sys.argv=['x','none']
from log import *; import collections
B='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/'; Q=json.load(open(B+'harm_orders.json'))
STORED={'Printed tax lines','Printed tax amounts','Printed sections','Prepayment Amount','Delivery Status','Invoice Status','Services to make (Service)','Delivery Check'}; ROLL={'Total','Untaxed Amount','Tax','Amount to Invoice','Total (MYR)','Untaxed Amount (MYR)'}
def get(rid):
    for k in range(4):
        try: d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ORDERS,'rowId':rid,'appId':APP,'getType':1}); d=d.get('data',d); d=d.get('rowData') or d; return json.loads(d) if isinstance(d,str) else d
        except Exception: time.sleep(1)
def one(t):
    r,o=t; first={}
    for e in o:
        if e[2] in STORED|ROLL and e[2] not in first: first[e[2]]=(e[7],e[5],e[3],e[1],e[0])
    if not first: return r,None,{},{}
    d=get(r); no=d.get('6ab0a141805aef703286cf7f'); st={}; ro={}
    for n,(i,v,tx,who,t0) in first.items():
        now=d.get(i)
        if n in ROLL or n=='Prepayment Amount':
            f=lambda x: round(float(x or 0),2)
            if abs(f(now)-f(v))>.0051: (ro if n in ROLL else st)[n]=(i,v,now)
        elif n in ('Delivery Status','Invoice Status'):
            opts={o['key']:o['value'] for o in F(ORDERS)[i]['options']}; a=[opts.get(k,k) for k in json.loads(now or '[]')]
            if a!=[tx] and a!=[v]: ro[n]=(i,tx or v,a)
        elif str(now or '')!=str(v or ''): st[n]=(i,v,now)
    return r,no,st,ro
with cf.ThreadPoolExecutor(10) as ex: res=[x for x in ex.map(one,Q.items()) if x[2] or x[3]]
c=collections.Counter(n for x in res for n in x[2]); d=collections.Counter(n for x in res for n in x[3]); print('orders with a stored text to put back',sum(1 for x in res if x[2]),dict(c)); print('totals that differ',sum(1 for x in res if x[3]),dict(d))
for x in res:
    if x[3]: print(x[1],{n:(v[1],'now',v[2]) for n,v in x[3].items()})
    if any(n in ('Services to make (Service)','Delivery Check') for n in x[2]): print('marker',x[1],x[0],{n:(v[1][:40],'now',str(v[2])[:60]) for n,v in x[2].items()})
if mode=='write':
    n=0
    for r,no,st,ro in res:
        if st:
            a=s.v3_call('PATCH',f'/v3/app/worksheets/{ORDERS}/rows/{r}',app_id=APP,body={'triggerWorkflow':False,'fields':[{'id':i,'value':v} for i,v,_ in st.values()]}); n+=bool(a.get('success'))
    print('orders written',n)
