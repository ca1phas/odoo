#!/usr/bin/env python3
"""C2: two workflows that start on the same change of a record; one writes a field, the other reads it (read only). Only fields people do not see, or that remember a former value."""
import sys,json,collections,re; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import lost2; from lost2 import *
world(); T={}
for o in ALL.values():
    if ON(o.id) and WI.get(o.id,{}).get('kind') in('record event','button'):
        x=o.D.get(o.start) or {}; T[o.id]=(o.ws,set(x.get('assignFieldIds') or []),str(x.get('triggerId')),WI[o.id]['kind'])
out=collections.OrderedDict()
for w,(ws,tf,tr,kind) in T.items():
    o=ALL[w]
    if kind!='record event': continue
    W={}
    for i,z in o.Wr.items():
        if o.root(o.D.get(i,{}).get('selectNodeId') or '')==o.start:
            for c,(what,fixed,new) in z.items(): W.setdefault(c,(i,what))
    for v,(ws2,tf2,tr2,k2) in T.items():
        if v==w or ws2!=ws or k2!='record event': continue
        same=tf&tf2; new=tr in('1','2') and tr2 in('1','2')
        if not (same or (new and not tf and not tf2)): continue
        p=ALL[v]
        for i,_ in p.O:
            for a,c in p.R[i]:
                if c in W and p.root(a)==p.start and (hidden(c) or re.search('previous|before|service|was ',fname(c),re.I)) and c not in tf2: out.setdefault((WS.get(ws),fname(c),o.name[:44]+' '+w[-5:],str(o.N[W[c][0]].get('name'))[:30],W[c][1],','.join(fname(x) for x in same)[:40] or 'when made'),collections.OrderedDict()).setdefault(p.name[:44]+' '+v[-5:],[]).append(str(p.N[i].get('name'))[:28])
print(len(out))
for k,v in out.items(): print(k[0],'›',k[1],'| written by',k[2],'«'+k[3]+'»',k[4],'| both start on',k[5],'| read by','; '.join(a+' ('+', '.join(dict.fromkeys(b))[:60]+')' for a,b in v.items())[:260])
