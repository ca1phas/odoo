"""read-only: entries of payments against their payments (number, status), posted entries without a number, paid payments without a number"""
import sys,json,time,collections,concurrent.futures as cf
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
INV='6aa90facf363582dd37a62f7'; PAY='6ab64ff1e43d174ab36df730'
def page(ws,p):
    for k in range(5):
        try:
            q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':'','isGetWorksheet':False}); d=q.get('data') if isinstance(q.get('data'),dict) else q
            return d.get('data') or [], d.get('count') or 0
        except Exception as e: err=e; time.sleep(1+k)
    raise err
def allrows(ws):
    a,n=page(ws,1)
    with cf.ThreadPoolExecutor(6) as ex: Q=list(ex.map(lambda p:page(ws,p)[0],range(2,(n+199)//200+1)))
    r={x['rowid']:x for l in [a]+Q for x in l}; return r,n
C={ws:(lambda r:(r.get('data') or r)['controls'])(s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':ws,'getRelationSearch':False,'resultType':3})) for ws in (INV,PAY)}
def opts(ws,cid): return {o['key']:o['value'] for c in C[ws] if c['controlId']==cid for o in c.get('options') or []}
def pick(v,o):
    try: k=json.loads(v)[0] if v and str(v).startswith('[') else v
    except Exception: k=v
    return o.get(k,k or '')
I,ni=allrows(INV); P,np=allrows(PAY)
io=opts(INV,'6aa9f847e54d2a34fa4dfeef'); it=opts(INV,'6aa9f847e54d2a34fa4dfeee'); po=opts(PAY,'6ab64ffcbd43f55762c4e53f')
N='6aa9f847e54d2a34fa4dfeed'; S='6aa9f847e54d2a34fa4dfeef'; T='6aa9f847e54d2a34fa4dfeee'; LINK='6b15fb1b6833155b66a41ca3'; PN='6ab64ffcbd43f55762c4e540'; PS='6ab64ffcbd43f55762c4e53f'
print('invoices/entries',len(I),'of',ni,'payments',len(P),'of',np)
none=[x for x in I.values() if pick(x.get(S),io)=='Posted' and (x.get(N) or '').strip().lower() in ('','draft','/')]
print('posted without a number:',[(x['rowid'],repr(x.get(N)),pick(x.get(T),it),x.get('ctime')) for x in none])
print('payment states',collections.Counter(pick(x.get(PS),po) for x in P.values()))
print('payments, not draft, without a number:',[(x['rowid'],pick(x.get(PS),po),repr(x.get(PN)),x.get('ctime')) for x in P.values() if pick(x.get(PS),po) not in('Draft',) and (x.get(PN) or '').strip().lower() in('','draft')][:20])
def sid(v):
    try: return [z['sid'] for z in json.loads(v)] if v and str(v).startswith('[{') else []
    except Exception: return []
by=collections.defaultdict(list)
for x in I.values():
    for p in sid(x.get(LINK)): by[p].append(x)
print('payments with two entries:',[(P.get(p,{}).get(PN),len(l)) for p,l in by.items() if len(l)>1][:10])
diff=[(P[p].get(PN),l[0].get(N),pick(P[p].get(PS),po),pick(l[0].get(S),io),l[0]['rowid'],l[0].get('ctime')) for p,l in by.items() if p in P and (P[p].get(PN) or '')!=(l[0].get(N) or '')]
print('entry number differs from its payment:',len(diff)); [print('  ',d) for d in diff[:25]]
noentry=[(x.get(PN),pick(x.get(PS),po),x['rowid'],x.get('ctime')) for x in P.values() if pick(x.get(PS),po) in('Paid','Reconciled') and x['rowid'] not in by]
print('paid without an entry:',len(noentry),noentry[:12])
st=collections.Counter((pick(P[p].get(PS),po),pick(l[0].get(S),io)) for p,l in by.items() if p in P); print('payment state / entry state',dict(st))
