"""E2E-NEW-B11: the invoice just made is found by its own record, no longer by "a draft with this order as Source Document" (that was another run's invoice when two ran at once)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
f=Flow('6aed2d6aba9d708102891429','E2E-NEW-B11',lane='financer')
try:
    mk,fd=f.id('Make the invoice'),f.id('Find the invoice just made'); INV='6aa90facf363582dd37a62f7'
    me=dict(nodeId=fd,nodeName='Find the invoice just made',nodeType=7,appType=1,actionId='406',filedId='rowid',filedValue='Record ID',sourceType=0,filedTypeId=2,enumDefault=0,conditionId='1',
            conditionValues=[dict(nodeId=mk,nodeName='Make the invoice',nodeType=6,appType=1,actionId='1',controlId='rowid',controlName='Record ID',sourceType=0)])
    f.set(fd,lambda d:d.update(filters=[{'spliceType':1,'conditions':[[me]]}]))
    if '--publish' in sys.argv: f.publish(['Find the invoice just made'],'The lines go on the invoice this run has made')
    else: f.diff(); f.drop()
except BaseException as e: say('STOPPED',(str(e) or repr(e))[:700]); f.drop(); raise SystemExit(1)
