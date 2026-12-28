#!/usr/bin/env python3
"""Health of the books and of the stock, read only:   ./ledger.py
   - every journal entry: debit = credit   - all entries together   - document numbers that stand twice   - every stock balance = its movements"""
import collections, concurrent.futures as cf, json, os, re, sys, time
from hap_cli.core.session import Session
R=os.path.dirname(os.path.abspath(__file__)); s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; W={x['name']:x['id'] for x in json.load(open(f'{R}/snap/menu.json')) if x['type']==0}
def page(ws,p):
    for k in range(5):
        try: q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}],'filterControls':[],'keyWords':''}); d=q.get('data',q); return (d.get('data') if isinstance(d,dict) else d) or [],(q.get('count') or (d.get('count') if isinstance(d,dict) else 0) or 0)
        except Exception as e: err=e; time.sleep(1+k)
    raise err
def load(name):
    ws=W[name]; C={c['controlName']:c for c in json.load(open(f'{R}/snap/ws/{ws}.json'))['info']['template']['controls'] if c['type'] not in(22,52)}
    a,n=page(ws,1)
    with cf.ThreadPoolExecutor(8) as ex: Q=list(ex.map(lambda p:page(ws,p)[0],range(2,(n+199)//200+1)))
    return {x['rowid']:x for l in [a]+Q for x in l},C
num=lambda v:float(v) if v not in(None,'') else 0.0
def link(v):
    try: return [(x['sid'],x.get('name','')) for x in json.loads(v)] if v and str(v).startswith('[{') else []
    except Exception: return []
t0=time.time(); out=[]
def say(*a): print(*a,flush=True); out.append(' '.join(str(x) for x in a))
with cf.ThreadPoolExecutor(5) as ex: L=dict(zip(('Journal Items','Invoices','Stock Move Lines','Stock','Orders','Transfers','Payments','Purchase Orders','Manufacturing Orders','POS Orders'),ex.map(load,('Journal Items','Invoices','Stock Move Lines','Stock','Orders','Transfers','Payments','Purchase Orders','Manufacturing Orders','POS Orders'))))
say('read in',round(time.time()-t0),'s:',', '.join(f'{len(r)} {n}' for n,(r,_) in L.items()))
def col(n,name): return L[n][1][name]['controlId']
def opt(n,name): return {o['key']:o['value'] for o in L[n][1][name].get('options') or []}
def pick(x,cid,o):
    v=x.get(cid); 
    try: k=json.loads(v)[0] if v and str(v).startswith('[') else v
    except Exception: k=v
    return o.get(k,'')
bad=collections.defaultdict(dict)                                              # {check: {id: text}}
# 1 every journal entry balances, and all posted entries together
J,IT=L['Invoices'][0],L['Journal Items'][0]; je,db,cr,ist,num_=col('Journal Items','Journal Entry'),col('Journal Items','Debit'),col('Journal Items','Credit'),col('Journal Items','Status'),col('Invoices','Number')
so,to=opt('Invoices','Status'),opt('Invoices','Type'); io=opt('Journal Items','Status'); stc,tyc=col('Invoices','Status'),col('Invoices','Type')
D,C,N=collections.Counter(),collections.Counter(),collections.Counter(); td=tc=0.0
for i,x in IT.items():
    e=(link(x.get(je)) or [('','')])[0][0]; D[e]+=num(x.get(db)); C[e]+=num(x.get(cr)); N[e]+=1
    if e not in J: bad['journal items without an entry'][i]=str(x.get(col('Journal Items','Label')))[:60]; continue
    st=pick(J[e],stc,so)
    if st=='Posted': td+=num(x.get(db)); tc+=num(x.get(cr))
    q=pick(x,ist,io)
    if q and q!=st: bad['an item whose status is not that of its entry'][i]=f"{J[e].get(num_)}: entry {st}, item {q}"
for e,x in J.items():
    st=pick(x,stc,so)
    if st=='Posted' and abs(D[e]-C[e])>.005: bad['posted entries where debit is not credit'][e]=f"{x.get(num_)} debit {D[e]:.2f} credit {C[e]:.2f}"
    if st=='Posted' and not N[e] and num(x.get(col('Invoices','Total'))): bad['posted documents with an amount and no journal items'][e]=f"{x.get(num_)} {pick(x,tyc,to)} {x.get(col('Invoices','Total'))}"
    if pick(x,tyc,to)!='Journal Entry' and abs(num(x.get(col('Invoices','Untaxed Amount')))+num(x.get(col('Invoices','Tax')))-num(x.get(col('Invoices','Total'))))>.011: bad['documents where untaxed + tax is not the total'][e]=f"{x.get(num_)} {pick(x,tyc,to)} {st}: {x.get(col('Invoices','Untaxed Amount'))} + {x.get(col('Invoices','Tax'))} / {x.get(col('Invoices','Total'))}"
say(f'all posted entries: debit {td:,.2f} credit {tc:,.2f} difference {td-tc:,.2f}')
if abs(td-tc)>.005: bad['the books as a whole']['all']=f'{td-tc:.2f}'
# 2 numbers that stand twice
for n,f in (('Invoices','Number'),('Orders','Number'),('Transfers','Reference'),('Payments','Number'),('Purchase Orders','Order Reference'),('Manufacturing Orders','Reference'),('POS Orders','Order Reference')):
    seen=collections.defaultdict(list); c=col(n,f); jc=L[n][1].get('Journal',{}).get('controlId') if n=='Invoices' else None
    for i,x in L[n][0].items():
        v=str(x.get(c) or '').strip()
        if v and v not in('/','Draft') and not (n=='Invoices' and pick(x,stc,so)=='Draft'): seen[(v,(link(x.get(jc)) or [('','')])[0][0] if jc else '')].append(i)
    for (v,_),l in seen.items():
        if len(l)>1: bad[f'{n}: a number stands twice'][v]=f'{len(l)} records: '+' '.join(l[:3])
# 3 every stock balance against its movements
M,B=L['Stock Move Lines'][0],L['Stock'][0]; ml,bl=L['Stock Move Lines'][1],L['Stock'][1]; POST,RES='6ac5a81f0e590eb436fe627f','6ac5a81f0e590eb436fe6280'
I,O,Q=collections.Counter(),collections.Counter(),collections.Counter()
for x in M.values():
    a,b=[(link(x.get(ml[f]['controlId'])) or [('','')])[0][0] for f in ('Source Stock Balance','Destination Stock Balance')]; I[b]+=num(x.get(POST)); O[a]+=num(x.get(POST)); Q[a]+=num(x.get(RES))
for i,x in B.items():
    w=[f"{n} {num(x.get(bl[n]['controlId'])):g} but the movements say {v:g}" for n,v in (('Incoming Posted Quantity',I[i]),('Outgoing Posted Quantity',O[i]),('Outgoing Reserved Quantity',Q[i])) if abs(num(x.get(bl[n]['controlId']))-v)>1e-4]
    if w: bad['stock balances that are not their movements'][i]=f"{x.get(bl['Balance Reference']['controlId'])} {x.get(bl['Location Path']['controlId'])}: "+'; '.join(w)
# against the first reading
P=f'{R}/health/ledger-base.json'; old=json.load(open(P)) if os.path.exists(P) else None
for k in sorted(set(bad)|set(old or {})):
    new=[i for i in bad[k] if old is not None and i not in old.get(k,{})]; gone=[i for i in (old or {}).get(k,{}) if i not in bad[k]]
    say(f'{k}: {len(bad[k])}'+(f', new since the first reading {len(new)}, gone {len(gone)}' if old is not None else ''))
    for i in (new if old is not None else list(bad[k]))[:8]: say('    ',i[:36],bad[k][i][:220])
if not bad: say('nothing wrong found')
if old is None or '--base' in sys.argv: json.dump(bad,open(P,'w'),ensure_ascii=False)
json.dump(dict(at=time.strftime('%Y-%m-%d %H:%M',time.gmtime(time.time()+8*3600)),debit=td,credit=tc,rows={n:len(r) for n,(r,_) in L.items()},bad=bad,said=out),open(f"{R}/health/ledger-{time.strftime('%d-%H%M',time.gmtime(time.time()+8*3600))}.json",'w'),ensure_ascii=False)
