import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
r=Role('Member','MASTER-B22')
try:
    assert r.old['userIds']==['acc9a8e2-f7e7-4038-8bcd-b4dd0fb89a57'],r.old['userIds']   # only the test account
    p=r.page('Sales Performance Dashboard'); print(p); assert p['checked'] is True; p['checked']=False
    for k,v in sorted(r.plan().items(),key=str): print('  ',k,str(v)[:130])
    assert len(r.plan())==1
    if 'save' in sys.argv: r.save('no longer opens the Sales Performance Dashboard, which shows invoice totals (Travis, 25 Dec, about 16:40)')
    else: r.drop()
except BaseException: r.drop(); raise
