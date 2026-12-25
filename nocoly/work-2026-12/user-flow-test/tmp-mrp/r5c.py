import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for v in('10','00'):
    w=Sheet('BoM Lines','MRP-B22','mrp'); w.change({'Component Tracking (Service)':{'strDefault':v}},'fill the look-up on the old lines, '+v)
