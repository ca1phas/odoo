"""own TEST payment (Paid): Reset to Draft, 14 s, Cancel, 14 s, Reset to Draft, 4 s, Confirm; then every 10 s: status, entry.   fy_undo_cancel.py <record> [seconds to watch]"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b12 import *
p=A[0]; T=int(A[1]) if len(A)>1 else 200
def st(): r=look(p); return (r['status'],r['number'],r['entries'],r.get('estatus'),r.get('enumber'))
say(hms(),'before',st())
for name,w in (('Reset to Draft',14),('Cancel',14),('Reset to Draft',4),('Confirm',0)):
    press(PAY,name,p); say(hms(),'pressed',name); time.sleep(w)
t0=time.time(); last=None
while time.time()-t0<T:
    v=st()
    if v!=last: say(hms(),f'+{time.time()-t0:.0f}s',v); last=v
    time.sleep(6)
say(hms(),'at the end',st())
