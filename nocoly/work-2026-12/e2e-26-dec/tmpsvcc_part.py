# print part N of a flow's script, with replacements: tmpsvcc_part.py <flow> <part> [old=>new …]
import sys,re
flow,n,*rep=sys.argv[1:]; s=open(f'tests/service/{flow}.js',encoding='utf-8').read()
ps=re.split(r'(?m)^// ═══ part (\d+)[^\n]*\n',s); d={ps[i]:ps[i+1] for i in range(1,len(ps),2)}; t=d[n]
for r in rep:
    a,b=r.split('=>',1); k=t.count(a); 
    if k<1: sys.exit(f'not found: {a[:80]}')
    t=t.replace(a,b); print(f'{k} x {a[:50]}',file=sys.stderr)
print(t.strip('\n'))
