"""steps that differ from the backup only in the ORDER of their fields (somebody moved fields on that form meanwhile)"""
from fixlib import _canon
def order_only(f,mine):
    ok=[]
    for n in f.diff(quiet=True):
        if any(m.lower() in (n or '').lower() for m in mine): continue
        ids=[i for i in f.det if f.nodes[i]['name']==n]
        if len(ids)!=1 or ids[0] not in f.before: continue
        a,b=f.before[ids[0]],f.det[ids[0]]; A={x['fieldId']:_canon(x) for x in a.get('fields') or []}; B={x['fieldId']:_canon(x) for x in b.get('fields') or []}
        rest=lambda d:_canon({k:v for k,v in d.items() if k!='fields'})
        if A and A==B and rest(a)==rest(b): ok.append(n); print('  same values, other order of the fields:',n)
    return ok
