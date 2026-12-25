import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for w in ('6b2a0235ffa867db911675d4','6b2a022dffa867db9116646b'):
    try: f=Flow(w,'MRP-B22','mrp'); f.show(); unlock(w)
    except Exception as e: print('ERR',str(e)[:400])
