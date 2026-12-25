import sys,json; sys.argv=['x']
src=open('/tmp/claude-0/s/904649822862/scratchpad/dates/pairs.py').read().split("print(collections.Counter")[0]; exec(src)
out=[]
for (p,l),v in G.items():
    if not l: continue
    for f in('Destination Stock Balance','Source Stock Balance'):
        by={}
        for x in v: by.setdefault(sid(x.get(LC[f])),x)
        by.pop('',None)
        if len(by)>1: out.append((p,nm(v[0].get(LC['Lot/Serial Number'])),f,[(b,x['rowid'],nm(x.get(LC['Transfer']))) for b,x in by.items()]))
print(len(out)); [print(o[0],'|',o[1],'|',o[2],'|',[(b[:6],i[:8],t) for b,i,t in o[3]]) for o in out[:14]]; json.dump(out,open('/tmp/claude-0/s/904649822862/scratchpad/dates/pairs.json','w'))
