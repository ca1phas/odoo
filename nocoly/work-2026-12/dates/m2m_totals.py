"""the totals that go over a many-to-many link, read from the parent's side.  Read only."""
import sys; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/all_totals.py').read().split("if __name__")[0])
NAMES={('Fiscal Positions','# Federal States'),('Invoices','Amount Paid'),('Invoices','Amount Paid (MYR)'),('Invoices','Live MyInvois documents'),('Invoices','Sales Order Count'),('Orders','Invoice Count'),('POS Orders','Live consolidated e-invoices'),('Packages','Reserved in Package'),('Payments',"Vendors' documents"),('Purchase Orders','Bill Count'),('Talent Pools','# Talents')}; REL={}
def get(a):
    ws,i,r=a; out=[]
    for p in range(1,20):
        for k in range(5):
            try: q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':ws,'rowId':i,'controlId':r,'appId':APP,'pageIndex':p,'pageSize':100,'getType':7}); d=q.get('data',q); l=(d.get('data') if isinstance(d,dict) else d) or []; break
            except Exception as e: time.sleep(1+k); l=None
        if l is None: return a,None
        out+=[x['rowid'] for x in l]
        if len(l)<100: break
    return a,out
for (ws,cid),c in sorted(F.items(),key=lambda k:(W[k[0][0]],k[1]['controlName'])):
    if c['type']!=37 or (W[ws],c['controlName']) not in NAMES: continue
    r=F[(ws,c['dataSource'].strip('$'))]; w=r['dataSource']; f=json.loads((c.get('advancedSetting') or {}).get('filters') or '[]'); P_,C_=every(ws),every(w); rid=r['controlId']
    need=[(ws,i,rid) for i,x in P_.items() if str(x.get(rid) or '0') not in('0','','[]') and (ws,i,rid) not in REL]
    with cf.ThreadPoolExecutor(10) as ex: REL.update(dict(ex.map(get,need)))
    bad=[]
    for i,x in P_.items():
        l=[C_[k] for k in REL.get((ws,i,rid)) or [] if k in C_ and passes(C_[k],w,f)]; q=[num(y.get(c['sourceControlId'])) for y in l]; v=len(l) if c['enumDefault']==6 else sum(q); h=num(x.get(cid))
        if abs(v-h)>.011: bad.append((i[:8],h,round(v,4),x['ctime'][2:16]))
    print('RIGHT' if not bad else 'LOOK ',W[ws],'›',c['controlName'],'|',len(need),'read,',len(bad),'of',len(P_),bad[:5],'' if not bad else [(F.get((w,y['controlId']),{}).get('controlName'),y['filterType'],y.get('values')) for g in f for y in (g.get('groupFilters') or [g])][:4],flush=True)
