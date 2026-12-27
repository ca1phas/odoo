import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from master_b1 import *
w=Sheet('Contacts','E2E-MASTER-B1','salesr'); print(len(w.controls),'fields')
LN={k:f"Company's {k} (Service)" for k in F}; have={c['controlName']:c['controlId'] for c in w.controls}
if not any(n in have for n in LN.values()):
    t=w.c('Parent name'); print(t['strDefault'],t['fieldPermission'],t['enumDefault'],t['dataSource'])
    base={k:v for k,v in t.items() if k not in ('controlId','sourceControl','relationControls','alias','desc','hint','encryId','deleteTime','lastEditTime','options','showControls')}
    try: w.add([{**base,'controlName':LN[k],'sourceControlId':i,'sourceControlType':typ,'fieldPermission':'011','alias':'','strDefault':'00','row':9999,'col':0} for k,(i,typ) in F.items()],'Hidden look-ups: the address of the company, for the form event of Company')
    except Stop as e: print('read back late:',str(e)[:80])
    for _ in range(8):
        time.sleep(3); w.load(); have={c['controlName']:c['controlId'] for c in w.controls}
        if all(n in have for n in LN.values()): break
print({k:have.get(n) for k,n in LN.items()}, len(w.controls))
