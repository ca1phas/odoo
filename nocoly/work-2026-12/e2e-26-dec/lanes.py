#!/usr/bin/env python3
"""Keep the lanes of repeats alive: the file LANES holds one line per lane, "1:2,3" = lane 1 does rounds 2 and 3. Called by every ./t, and by hand after a restart of the machine."""
import os, subprocess, sys
R=os.path.dirname(os.path.abspath(__file__))
def keep(say=False):
    p=f'{R}/LANES'
    for l in open(p).read().split() if os.path.exists(p) and not os.path.exists(f'{R}/NOLANE') else []:
        n,rounds=l.split(':'); f=f'{R}/rounds/lane{n}.pid'
        try:
            pid=int(open(f).read()); os.kill(pid,0)
            if 'lane.py' in open(f'/proc/{pid}/cmdline').read(): continue
        except Exception: pass
        h=open(f'{R}/rounds/lane{n}.log','a'); q=subprocess.Popen([sys.executable,'-u',f'{R}/lane.py',n,rounds],stdin=subprocess.DEVNULL,stdout=h,stderr=h,start_new_session=True); open(f,'w').write(str(q.pid))
        if say: print('lane',n,'started, rounds',rounds)
if __name__=='__main__': keep(True)
