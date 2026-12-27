"""E2E-NEW-B15: what a request approves inside another workflow may start the timesheet lines"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from projectr_lib import *
T='6b207c88a7d279fdd1c24930'
for w,n in [('6b2bb811becccd95cf7009b9','the rest of a request'),('6b2ab0c8ffa867db91815a59','a request made for several employees'),('6b2a75ebfde3866cd82c8b50','a changed request that is approved')]:
    try: may_start(w,[T],'E2E-NEW-B15',f'{n}: its days go on the timesheet too')
    except Exception as e: say('LEFT',w,str(e)[:300])
