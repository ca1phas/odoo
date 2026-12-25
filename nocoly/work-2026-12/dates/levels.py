"""Which totals (roll-ups) of the app add up a value that is itself worked out from another total?  Read only, from the snapshot of 25 Dec."""
import json,glob,re,functools
P='/tmp/claude-0/s/904649822862/scratchpad/deck/plugin/snap/ws/'; W={}; F={}
for p in glob.glob(P+'*.json'):
    I=json.load(open(p))['info']; W[I['worksheetId']]=I['name']
    for c in I['template']['controls']: F[(I['worksheetId'],c['controlId'])]=c
IDS=re.compile(r'[0-9a-f]{24}')
def rel(ws,c):   # the relation a roll-up or look-up goes through
    r=(c.get('dataSource') or '').strip('$'); return F.get((ws,r))
@functools.lru_cache(None)
def path(ws,cid,deep=0):
    """number of roll-ups on the way to this value, and the way"""
    c=F.get((ws,cid))
    if not c or deep>12: return (0,())
    t=c['type']; best=(0,())
    if t==37:
        r=rel(ws,c); w=r and r.get('dataSource'); n,v=path(w,c.get('sourceControlId'),deep+1) if r else (0,())
        # the roll-up's own filter can also read worked-out fields
        return (n+1,((W.get(ws),c['controlName']),)+v)
    if t==30:
        r=rel(ws,c); w=r and r.get('dataSource')
        return path(w,c.get('sourceControlId'),deep+1) if r else (0,())
    if t in(31,53,32,38):
        for x in set(IDS.findall(json.dumps(c.get('dataSource') or '')+json.dumps((c.get('advancedSetting') or {}).get('defaultfunc') or ''))):
            if x!=cid:
                b=path(ws,x,deep+1)
                if b[0]>best[0]: best=b
        return best
    return best
out=[]
for (ws,cid),c in F.items():
    if c['type']==37:
        n,v=path(ws,cid)
        if n>1: out.append((n,W[ws],c['controlName'],cid,v))
print(len([1 for c in F.values() if c['type']==37]),'totals;',len(out),'of them add up a value that comes from another total')
for n,w,name,cid,v in sorted(out,key=lambda x:(x[1],x[2])): print(n,'|',w,'›',name,cid,'|',' ← '.join(f'{a}.{b}' for a,b in v[1:]))
