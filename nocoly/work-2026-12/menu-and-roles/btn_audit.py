import collections
from matrix import *
B=D['buttons']; tot=0; out=collections.OrderedDict()
def shut(n,i): return {x.get('buttonId') for x in R[n][i].get('unableCustomButtons') or []}
for i,l in B.items():
    act=[b for b in l if b['status']==1 and not b.get('disabled')]
    if not act: continue
    for n in M:
        c=C[n][i]
        if not c: continue
        o=[b for b in act if b['btnId'] not in shut(n,i)]
        if not c['e'] and not c['a'] and o:
            tot+=len(o); out.setdefault((W[i]['name'],tuple(sorted((b['name']+('°' if new(b['btnId']) else '')) for b in o))),[]).append(AB[n])
if __name__=='__main__':
    act=sum(1 for l in B.values() for b in l if b['status']==1 and not b.get('disabled')); print('active buttons',act,'| open to view-only roles:',tot)
    for (w,b),r in out.items(): print(' ',w,'|',' '.join(r),'|',', '.join(b)[:300])
