#!/usr/bin/env python3
"""Who writes and who reads a field (read only, from the dump).  who.py "<Worksheet>" "<Field>[;<Field>]" [short]"""
import sys; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import lost2; from lost2 import *
world()
for name in sys.argv[2].split(';'):
    ids=[c for c,v in FN.items() if v[0]==sys.argv[1] and v[1]==name.strip()]
    for c in ids:
        print('==',sys.argv[1],'›',name,FN[c][2],'type',FN[c][3],c); ln=[]
        for o in ALL.values():
            if not ON(o.id): continue
            for i,_ in o.O:
                w=o.Wr[i].get(c); x=o.D.get(i,{}); v=o.N[i]
                if not w and v.get('typeId')==6 and v.get('actionId')=='1' and any(f['fieldId']==c and (f.get('fieldValue') or f.get('nodeId')) for f in x.get('fields') or []): w=('new record',0,'')
                if w: ln.append((o.name[:44],o.id[-5:],'WRITE '+str(w[0])+(' '+str(w[2])[:12] if w[0]=='a fixed value' else ''),v.get('name'),v.get('typeId')))
                if any(b==c for a,b in o.R[i]): ln.append((o.name[:44],o.id[-5:],'read',v.get('name'),v.get('typeId')))
                if any(f[0]==c for f in filt(x)): ln.append((o.name[:44],o.id[-5:],'search',v.get('name'),v.get('typeId')))
                if v.get('typeId') in (None,0) and c in (x.get('assignFieldIds') or []): ln.append((o.name[:44],o.id[-5:],'STARTS IT',v.get('name'),0))
        for l in ln: print('  ',l[1],l[0],'|',l[2],'|',str(l[3])[:50],'t'+str(l[4] or 0))
