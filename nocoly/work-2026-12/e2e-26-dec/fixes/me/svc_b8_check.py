"""Read-only: for every open repair, what the parts say, what the total says, and what the transfer counts."""
import sys,json,collections
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
RO='6b20174da62994a5e39a4485'; PARTS='6b201759050e3b2a11d0d64e'; TR='6ac303825e337edf2bf1b7b4'
def rows(ws):
    def page(p): r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':100,'pageIndex':p,'status':1,'getType':1,'searchType':1,'keyWords':'','filterControls':[],'isGetWorksheet':False}); d=r.get('data') or r; return d if isinstance(d,list) else d.get('data',[])
    o=[]; p=1
    while True:                                                       # ten pages at a time
        with cf.ThreadPoolExecutor(6) as e: Q=list(e.map(page,range(p,p+10)))
        for L in Q: o+=L
        if not Q[-1]: return list({x['rowid']:x for x in o}.values())
        p+=10; continue
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':200,'pageIndex':p,'status':1,'getType':1,'searchType':1,'keyWords':'','filterControls':[],'isGetWorksheet':False}); d=r.get('data') or r; L=d if isinstance(d,list) else d.get('data',[]); o+=L
        if len(L)<200: return o
        p+=1
one=lambda v:(json.loads(v)[0] if v and v!='[]' else {})
w=Sheet('Repair Orders','E2E-SVC-B8',lane='servicex'); st={o['key']:o['value'] for o in w.c('Status')['options']}; title=next(c for c in w.controls if c.get('attribute')==1)['controlId']; ptr=w.c('Parts Transfer')['controlId']
R=rows(RO); P=collections.defaultdict(list)
for x in rows(PARTS):
    k=one(x.get('6b2017596833155b66a63da9')); P[k.get('sid')].append((x.get('6b2e85d94c38d63d3e841f8f'),one(x.get('6b2017596833155b66a63dab')) if str(x.get('6b2017596833155b66a63dab')).startswith('[') else ''))
T={x['rowid']:x for x in rows(TR)}
n=bad=0
for x in R:
    if st.get(one(x.get('6b20174da62994a5e39a4490')) if x.get('6b20174da62994a5e39a4490') else '') not in ('Confirmed','Under Repair'): continue
    n+=1; L=[a for a,_ in P[x['rowid']]]; t=T.get(one(x.get(ptr)).get('sid') if x.get(ptr) else '',{}); nr=t.get('6b29f3a63c113f17705ecd50'); tot=x.get('6b2e8680bb0a1fd6d9c71024'); mx=max([float(a or 0) for a in L] or [0]); rule='' if not float(tot or 0) else 'Not available' if float(nr or 0)>0 else 'Available'; now_=x.get('6b2e86833c113f17706468b6') or ''; right='' if mx==0 else 'Not available' if mx==2 else 'Available'
    if now_!=right or rule!=right: bad+=1; print(x.get(title),'shows',repr(now_),'parts say',repr(right),'new rule',repr(rule),'| total',tot,'levels',L,'not ready',nr,t.get('6b251a1a60452c88e55303cb'))
print(n,'open repairs,',bad,'where something differs')
print('transfers read',len(T),'repairs',len(R),'parts',sum(len(v) for v in P.values()))
for x in R:
    if st.get(one(x.get('6b20174da62994a5e39a4490')) if x.get('6b20174da62994a5e39a4490') else '') in ('Confirmed','Under Repair'):
        i=one(x.get(ptr)).get('sid') if x.get(ptr) else None; t=T.get(i,{}); print(x.get(title),i,'in list' if t else 'not in list',t.get('6b29f3a63c113f17705ecd50'),[a for a,_ in P[x['rowid']]],x.get('6b2e86833c113f17706468b6'))
