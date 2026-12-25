import sys,json; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_totals.py').read().split("if __name__")[0])
only=[a for a in sys.argv[1:]]; sids=lambda v:[x['sid'] for x in json.loads(v)] if v and str(v).startswith('[{') else []
def key(v):
    if v in(None,''): return []
    t=str(v)
    if t.startswith('['):
        try: return [x.get('sid') if isinstance(x,dict) else str(x) for x in json.loads(t)]
        except Exception: return [t]
    return [t]
def passes(x,w,f):
    ok=None
    for g in f:
        for y in (g.get('groupFilters') or [g]):
            v=key(x.get(y['controlId'])); vals=[str(q) for q in y.get('values') or []] or [str(y.get('value'))]; t=y['filterType']; typ=F.get((w,y['controlId']),{}).get('type')
            if t in(2,51): r=any(q in vals for q in v) or (typ==36 and vals==['0'] and v in([],['0']))
            elif t in(6,52): r=not any(q in vals for q in v)
            elif t==13: r=num(x.get(y['controlId']))>float(vals[0])
            else: raise Stop(f'filter type {t}')
            ok=r if ok is None else (ok and r if y['spliceType']==1 else ok or r)
    return True if ok is None else ok
tot=0; res=[]
for ws,cid in sorted(FEED,key=lambda k:(W[k[0]],F[k]['controlName'])):
    c=F[(ws,cid)]
    if only and W[ws] not in only: continue
    if W[ws] in('Stock','Tasks') and not only: continue
    r=rel(ws,c); w=r['dataSource']; f=json.loads((c.get('advancedSetting') or {}).get('filters') or '[]'); back=r.get('sourceControlId'); src=c.get('sourceControlId'); agg=c.get('enumDefault'); t=time.time()
    P_=every(ws); C_=every(w); S_=collections.defaultdict(list)
    tax=W.get(w)=='Taxes'
    if tax:
        for i,x in P_.items():
            for k in sids(x.get(r['controlId'])):
                if k in C_ and passes(C_[k],w,f): S_[i].append(C_[k])
    else:
        for x in C_.values():
            if passes(x,w,f):
                for k in sids(x.get(back)): S_[k].append(x)
    bad=[]
    for i,x in P_.items():
        l=S_.get(i,[]); v=len(l) if agg==6 else sum(num(y.get(src)) for y in l) if agg==5 else max([num(y.get(src)) for y in l] or [0]); h=num(x.get(cid))
        if abs(v-h)>0.011: bad.append((i,h,round(v,4),x))
    tt=[k for k in F if k[0]==ws and F[k].get('attribute')==1]; tt=tt[0][1] if tt else None
    print(('OK   ' if not bad else 'WRONG'),W[ws],'›',c['controlName'],'|',len(P_),'records,',len(C_),'below |',len(bad),'differ',[(str(x.get(tt))[:28],'has',h,'should',v,x.get('ctime')[5:16],x.get('utime')[5:16]) for i,h,v,x in bad[:5]],flush=True); res+= [(W[ws],c['controlName'],cid,i,h,v) for i,h,v,x in bad]
json.dump(res,open('/tmp/claude-0/s/904649822862/scratchpad/dates/lost_check.json','w'))
