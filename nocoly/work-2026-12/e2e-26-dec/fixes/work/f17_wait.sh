cd /tmp/claude-0/s/540252497051/scratchpad/uft
while kill -0 19307 2>/dev/null || kill -0 19312 2>/dev/null; do sleep 10; done
python3 - <<'P'
import json,os,collections
for k,want in (('finance',{'E2E-FIN-17':None}),('sales',{'E2E-SALES-12':None,'E2E-SALES-07':None})):
    p=f'rounds/2.3/{k}.jsonl'
    if not os.path.exists(p): print(k,'no rows'); continue
    o=collections.defaultdict(dict)
    for l in open(p):
        r=json.loads(l)
        if r['flow'] in want: o[(r['flow'],r['run'])][r['no']]=r
    for (f,run),S in sorted(o.items(),key=str):
        print(f,'run',run,' '.join(f"{n}:{S[n]['result']}" for n in sorted(S,key=lambda n:int(n))))
        for n in S:
            if S[n]['result'] not in('pass','looked','skip') or (f,int(n)) in (('E2E-FIN-17',3),('E2E-SALES-12',9),('E2E-SALES-07',12)): print('   ',n,S[n]['at'][11:],S[n]['result'],str(S[n].get('seen'))[:330].replace('\n',' '))
P
echo "failed runs of the changed workflows:"; ./hist.py --since "2026-12-27 17:14" --wf 6aed2a4a25c83a31540eb6aa,6ad9e5b04c214f5981bdde03,6b2e29d6ffa867db91768ca8,6aed2d6aba9d708102891429,6b1fb7dfa7d279fdd1b116cd,6b2db3cbf628c04aa3a8aeb6,6b2b1b8bffa867db91d9c9dc,6b2a9d95becccd95cf7fb58a,6b2e1d7ee4b29d3f7ddf1839 </dev/null | cut -c1-200 | tail -n 8
echo "runs of the changed workflows:"; ./hist.py --since "2026-12-27 17:24" --wf 6b2e29d6ffa867db91768ca8,6aed2d6aba9d708102891429,6b1fb7dfa7d279fdd1b116cd,6b2db3cbf628c04aa3a8aeb6,6b2b1b8bffa867db91d9c9dc,6b2a9d95becccd95cf7fb58a --status all </dev/null | grep -v "^--" | cut -c23-90 | sort | uniq -c | head -n 12
python3 - <<'P'
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from f17 import *
r=rows(INV,[{'controlId':'6b30d5d260452c88e55b1fc9','dataType':2,'spliceType':1,'filterType':8,'values':[],'value':''}],50); print('mark still set on',[(x.get(cid(INV,'Number')),x.get('ctime')) for x in r])
P
