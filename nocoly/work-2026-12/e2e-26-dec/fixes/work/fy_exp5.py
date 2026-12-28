import sys; sys.argv=['x','none']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_exp import *
p='322e8b3d-8d2e-40c1-960a-7efb26ba9b6c'; cid='520d34e9-9d5d-4b6b-91d6-1ccd33d66de1'; pw('Cancel',p); t0=time.time(); print(hms(),'Cancel',flush=True); last=None
while time.time()-t0<175:
    c,rr=show(cid); y=one(PAY,p); v=(c['Status'],c.get('Amount Due'),rr['paid'],val(PAY,'Status',y),'names '+val(PAY,'Invoices',y),'entry '+(val(PAY,'Journal Entry',y) or '-'))
    if v!=last: print('  ',hms(),f'+{time.time()-t0:.0f}s',v,flush=True); last=v
    time.sleep(5)
