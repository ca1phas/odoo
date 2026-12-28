"""E2E-PRJ-B1: choosing the project of a task fills in its customer when none stands there (Odoo: _compute_partner_id)"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from master_b1 import *
P='6b201cbbe65be97d24838926'; CU='6b201cbbe65be97d24838930'; PCU='6b201ca7050e3b2a11d0d7ab'; LK="Project's customer (Service)"
w=Sheet('Tasks','E2E-PRJ-B1','salesr'); have={c['controlName'] for c in w.controls}
if LK not in have:
    t=w.c('Project team (Service)') if 'Project team (Service)' in have else w.c('Project manager (Service)'); src=Sheet('Projects').c('Customer')
    base={k:v for k,v in t.items() if k not in ('controlId','sourceControl','relationControls','alias','desc','hint','encryId','deleteTime','lastEditTime','options','showControls')}
    try: w.add([{**base,'controlName':LK,'sourceControlId':PCU,'sourceControlType':29,'fieldPermission':'011','alias':'','strDefault':'00','row':9999,'col':0}],'Hidden look-up: the customer of the project, for the form event of Project')
    except Stop as e: print('read back late:',str(e)[:80])
    for _ in range(8):
        time.sleep(3); w.load()
        if any(c['controlName']==LK for c in w.controls): break
print(w.c(LK)['controlId'], len(w.controls))
E1=[ev('The customer of the project',[cond(P,29,8),cond(CU,29,7)],[(CU,P,PCU)])]
def ch(c): assert c['advancedSetting'].get('custom_event') in (None,'','[]'); c['advancedSetting']['custom_event']=json.dumps(E1)
w.change({P:ch},'Choosing the project of a task fills in its customer when none stands there yet')
