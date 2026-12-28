#!/usr/bin/env python3
"""Every step that prints a file (type 18): workflow, name of the file, what it prints, who uses it (read only, from the dump)."""
import sys; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import st,lost2; from lost2 import *
world(); n=0
for o in sorted(ALL.values(),key=lambda o:(MOD(o.id),o.name)):
    for i,_ in o.O:
        if o.N[i].get('typeId')!=18: continue
        n+=1; x=o.D[i]; use=[str(o.N[j].get('name'))[:34]+' t'+str(o.N[j].get('typeId')) for j,_ in o.O if any(a==i for a,b in o.R[j])]
        print(MOD(o.id),o.id[-5:],'on ' if ON(o.id) else 'OFF',o.name[:48],'|',str(o.N[i].get('name'))[:30],'|',st.rd(x.get('fileName'),o.N),'| pdf',x.get('pdf'),'|',WS.get(x.get('appId'),'?'),'| ->','; '.join(use)[:120])
print(n)
