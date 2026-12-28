#!/usr/bin/env python3
"""./wmsk_step.py <FLOW> <no> [no …] [-w width]   the code of steps, nothing else   |   ./wmsk_step.py <FLOW> --def name,name   the definitions of helpers (last part that has them)"""
import sys,re
a=sys.argv[1:]; w=2600
if '-w' in a: i=a.index('-w'); w=int(a[i+1]); del a[i:i+2]
f=a.pop(0); L=open(f'/tmp/claude-0/s/540252497051/scratchpad/uft/tests/wms/{f}.js',encoding='utf-8').read().split('\n')
if a[0]=='--def':
    for n in a[1].split(','):
        k=[i for i,l in enumerate(L) if re.match(rf'const {n} = ',l)]
        if not k: print('--',n,'not there'); continue
        i=k[-1]; out=[L[i]]
        while not L[i].rstrip().endswith((';','}')) or (len(out)==1 and L[i].rstrip().endswith('{')) :
            i+=1; out.append(L[i])
            if L[i].startswith('};') : break
        if len(k): print(f'{k[-1]+1} ({len(k)}x):','\n'.join(x[:w] for x in out[:14]))
else:
    for no in a:
        for i,l in enumerate(L):
            if re.search(rf'T\.step\({no}, ',l):
                j=i
                while not re.match(r'^\}(, \{.*\})?\);',L[j]) and j<len(L)-1: j+=1
                print('\n'.join(f'{q+1}: '+L[q][:w] for q in range(i,j+1)))
