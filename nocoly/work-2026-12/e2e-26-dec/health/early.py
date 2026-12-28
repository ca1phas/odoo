#!/usr/bin/env python3
"""E: a message (or a new record) made when a record is saved reads a field that ANOTHER workflow of the same save fills or changes a moment later (read only, from the dump).
  Only messages of type 5, 11, 27, 17 and what their code steps read; both workflows start when the record is made, or on the same field."""
import sys,json,collections; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import lost2; from lost2 import *
world(); T={}
for o in ALL.values():
    if ON(o.id) and WI.get(o.id,{}).get('kind')=='record event':
        x=o.D.get(o.start) or {}; T[o.id]=(o.ws,set(x.get('assignFieldIds') or []),str(x.get('triggerId')))
def used(o):
    out={}
    for i,_ in o.O:
        if o.N[i].get('typeId') not in (5,11,27,17): continue
        st=[(i,0)]; seen=set()
        while st:
            j,d=st.pop()
            if j in seen or d>4: continue
            seen.add(j)
            for a,c in o.R.get(j,()):
                if o.root(a)==o.start: out.setdefault(c,(i,j))
                elif o.N.get(a,{}).get('typeId')==14: st.append((a,d+1))
    return out
out=collections.OrderedDict(); n=0
for w,(ws,tf,tr) in T.items():
    u=used(ALL[w]); n+=bool(u)
    if not u: continue
    for v,(ws2,tf2,tr2) in T.items():
        if v==w or ws2!=ws: continue
        if not ((tr in('1','2') and tr2 in('1','2')) or (tf&tf2)): continue
        p=ALL[v]
        for i,z in p.Wr.items():
            if p.root(p.D.get(i,{}).get('selectNodeId') or '')!=p.start: continue
            for c in z:
                hit=[x for x in [c]+list(closure(c)) if x in u and x not in tf]
                for x in hit: out.setdefault((MOD(w),w[-5:],ALL[w].name[:44],fname(x),str(ALL[w].N[u[x][0]].get('name'))[:26]),collections.OrderedDict())[p.name[:44]+' '+v[-5:]+' «'+str(p.N[i].get('name'))[:24]+'»']=1
print(n,'workflows that start by themselves and tell somebody something from the record;',len(out),'values another workflow of the same save writes')
for k,v in out.items(): print(*k,sep=' | ',end=' <= '); print('; '.join(list(v)[:3])[:200])
