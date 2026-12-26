#!/usr/bin/env python3
"""C: a workflow that starts by itself on a record reads a field that another workflow (or a button's) empties a moment later (read only, from the dump).
  Printed only when both can run on one change: the reader starts on the field itself, on another field the emptier writes in the same run, on a field of the same window, or when the record is made."""
import sys,json,collections; R='/tmp/claude-0/s/540252497051/scratchpad/uft'; sys.path.insert(0,R+'/health'); import lost2; from lost2 import *
world(); WIN=collections.defaultdict(set); BT={}
for p in glob.glob(WSD):
    d=json.load(open(p))
    for b in d.get('btns') or []: BT[b['btnId']]={x['controlId'] for x in b.get('writeControls') or []}
EMP=collections.defaultdict(list)
for o in ALL.values():
    if not ON(o.id): continue
    for u,w in o.Wr.items():
        for c,(what,fixed,new) in w.items():
            if what in('emptied','unticked'): EMP[c].append((o,u))
def trig(o): x=o.D.get(o.start) or {}; return x.get('appId') or o.ws, set(x.get('assignFieldIds') or []), str(x.get('triggerId'))
n=0; out=collections.OrderedDict()
for o in ALL.values():
    if not ON(o.id) or WI.get(o.id,{}).get('kind')!='record event': continue
    ws,tf,tr=trig(o)
    for i,r in o.R.items():
        for a,c in r:
            if c not in EMP or o.root(a)!=o.start: continue
            for e,u in EMP[c]:
                if e.id==o.id: continue
                win=BT.get((e.D.get(e.start) or {}).get('triggerId'),set()); same=set().union(*[set(w) for w in e.Wr.values()]) if e.Wr else set(); etf=trig(e)[1]
                if tr=='3': continue                                    # starts on deletion
                why='on the field itself' if c in tf else ('on a field of the same window' if tf&win else ('starts on any change' if not tf and tr!='1' else ('both start on the same field' if tf&etf else ('when the record is made' if tr=='1' and trig(e)[2] in('1','2') else ''))))
                if not why and tf&same: why='on a field the emptier writes too'
                if why: out.setdefault((ws and WS.get(ws,'?'),fname(c),e.name[:44],e.id[-5:],str(e.N[u].get('name'))[:30]),collections.OrderedDict()).setdefault((o.name[:50],o.id[-5:],why),[]).append(str(o.N[i].get('name'))[:30])
print(len(EMP),'fields are emptied by some step;',len(out),'pairs of field and emptier with a reader that starts by itself')
for k,v in out.items():
    print(' '.join(k[:1]),'›',k[1],'| emptied by',k[2],k[3],'«'+k[4]+'»')
    for a,b in v.items(): print('     read by',a[0],a[1],'('+a[2]+')',', '.join(dict.fromkeys(b))[:80])
