from fixlib import *
import sys
for wid,step in (('6b0d116bd8ba16a402db14e8',None),):
    f=Flow(wid,'no-op test','fixer',force=True); f.show()
    try:
        f.set(f.rows[0]['id'],{}); 
        done=set()
        for r in f.rows[1:]:
            if r['type'] in done: continue
            done.add(r['type']); f.set(r['id'],{})
        print('DIFF after saving one step of each kind unchanged:'); f.diff()
    finally: f.drop()
