#!/usr/bin/env python3
"""A lane of repeats: goes through the modules and replays every flow that has a verdict and is still missing in the round. Several lanes may run at once.
   nohup ./lane.py <lane 1..5> <rounds, e.g. 2,3,4> &      ends when all rounds are complete and nothing new came for an hour, or when the file NOLANE exists"""
import fcntl, json, os, subprocess, sys, time
R=os.path.dirname(os.path.abspath(__file__)); lane=sys.argv[1]; rounds=sys.argv[2].split(','); M='finance sales purchase wms crm pos mrp service hr project master extra'.split(); idle=time.time()
def left(k,n):
    try: V=[v['id'] for v in json.load(open(f'{R}/verdicts/{k}.json'))['flows']]
    except Exception: return 0
    import re; once=set(re.findall(r"E2E-WMS-01",'E2E-WMS-01'))|{f'E2E-NEW-{i:02}' for i in (*range(1,8),18,19,20,*range(25,29),*range(31,45))}
    return sum(v not in once and not os.path.exists(f'{R}/rounds/{n}/{v}.json') for v in V)
while time.time()-idle<3600 and not os.path.exists(f'{R}/NOLANE'):
    did=False
    for n in rounds:
        for k in M:
            if os.path.exists(f'{R}/NOLANE') or not left(k,n): continue
            os.makedirs(f'{R}/rounds/{n}',exist_ok=True); h=open(f'{R}/rounds/{k}.lane','w')
            try: fcntl.flock(h,fcntl.LOCK_EX|fcntl.LOCK_NB)
            except OSError: continue                                                   # another lane has this module
            did=True; idle=time.time()
            with open(f'{R}/rounds/{n}/{k}9.log','a') as o: subprocess.run([sys.executable,'-u',f'{R}/again.py',f'{k}9','--round',n,'--missing','--work'],stdout=o,stderr=o)
            h.close(); break
        else: continue
        break
    if not did: time.sleep(60)
