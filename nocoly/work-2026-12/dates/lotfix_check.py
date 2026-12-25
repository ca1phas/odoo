"""are the helper fields filled on every line?  python3 lotfix_check.py"""
import sys,json,collections; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat'); sys.argv=['x']
exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/balances.py').read().split("t=time.time(); lines")[0])
A,B='6b2e9fe94c38d63d3e8423c1','6b2e9fe94c38d63d3e8423c2'; lines,n=every(L); LO=Sheet('Locations','LOOK','dates'); locs,_=every(LO); CAT='6ac322a50e590eb436fe2d70'
key=lambda v:(json.loads(v) if v and str(v).startswith('[') else [v] if v else [])
K={x['rowid']:key(x.get(CAT)) for x in locs}; FR,TO='6ac327555e337edf2bf1bfa8','6ac327555e337edf2bf1bfa6'; OWN=('0dd190ef-13b5-416f-8ef0-cb9345fcdb6c','c9ff054a-02b0-428f-8409-0c7c7cbc0cb5')
bad=[x for x in lines if key(x.get(A))!=K.get(sid(x.get(FR)),[]) or key(x.get(B))!=K.get(sid(x.get(TO)),[])]
print(len(lines),'lines; look-ups not as the location says:',len(bad),[(x['rowid'][:8],x['ctime'],key(x.get(A)),K.get(sid(x.get(FR)))) for x in bad[:3]])
f=[c for c in L.controls if c['controlName']=='Change of Own Stock (Service)']
if f:
    f=f[0]['controlId']; own=lambda i:any(q in OWN for q in K.get(i,[])); w=[(x['rowid'],num(x.get(f)),num(x.get('6ac5a7fa91143e1169ecfa91'))*(own(sid(x.get(TO)))-own(sid(x.get(FR))))) for x in lines]; w=[y for y in w if abs(y[1]-y[2])>1e-6]; print('change of own stock wrong on',len(w),w[:4],'| filled',sum(1 for x in lines if x.get(f) not in(None,'')))
