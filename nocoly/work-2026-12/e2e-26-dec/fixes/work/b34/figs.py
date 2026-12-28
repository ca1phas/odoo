"""Are the stock figures of a quotation right?  figs.py <order number> [seconds to wait]   free and forecast of the two TEST 28DEC B34 items are read from Stock; each line less the lines above it"""
from log import *
Q=fid(LINES,'Quantity',6); PV=fid(LINES,'Product',29); AV=fid(LINES,'Availability',11); FC=fid(LINES,'Forecasted Stock',6); FR=fid(LINES,'Available',6); NO=fid(LINES,'Line No.',33); SQ=fid(LINES,'Sequence',6); RUN=fid(LINES,'Stock Check Run (Service)',2)
STK='6ac323b20e590eb436fe2e1c'; D=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/state.json'))
def bal(v):
    q=D['qa'] if v==D['aV'] else D['qb']; f=F(STK); n=lambda x: next(k for k,c in f.items() if c['controlName']==x)
    r=rows(STK,[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'values':[q]}],1); h=sum(float(x.get(n('On Hand')) or 0) for x in r); return h,h-sum(float(x.get(n('Reserved')) or 0) for x in r)
def look(oid):
    L=rows(LINES,[rel('6ab0c740e43d174ab37535b1',oid)],200); L.sort(key=lambda x:(float(x.get(SQ) or 0),float(x.get(NO) or 0))); return L
def judge(L,B):
    above={}; bad=[]; filled=0
    for x in L:
        v=json.loads(x.get(PV) or '[]'); v=v[0]['sid'] if v else ''; q=float(x.get(Q) or 0); a=above.get(v,0); on,free=B[v]
        has=x.get(FC) not in (None,''); filled+=has
        if not has or abs(float(x[FR] or 0)-(free-a))>.005: bad.append((x.get(NO),q,x.get(FR),free-a))
        above[v]=a+q
    return filled,bad
if __name__=='__main__':
    o=find(sys.argv[1]); w=float(sys.argv[2]) if len(sys.argv)>2 else 0; t0=time.time(); last=None
    while True:
        B={D['aV']:bal(D['aV']),D['bV']:bal(D['bV'])}; L=look(o['rowid']); n,bad=judge(L,B); k=(n,len(bad))
        if k!=last: print((dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S'),f'{len(L)} lines, {n} with figures, {len(bad)} not right',bad[:3],'marks',sum(1 for x in L if x.get(RUN)),flush=True); last=k
        if (not bad) or time.time()-t0>w: break
        time.sleep(6)
