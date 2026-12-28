"""the same fault as E2E-CRM-B1 on a contact: an emptied State emptied the Country (Odoo _onchange_state keeps it), and an address without a country loses the sales tax"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from master_b1 import *
SA='6aace6c3e54d2a34fa4e530c'; CY='6aacb7e2e54d2a34fa4e42a4'; SC='6aace384bd43f55762c74891'; LK="State's country (Service)"
w=Sheet('Contacts','E2E-MASTER-B1','salesr'); have=lambda: {c['controlName']:c['controlId'] for c in w.controls}
if LK not in have():
    t=w.c("Company's Country (Service)"); base={k:v for k,v in t.items() if k not in ('controlId','sourceControl','relationControls','alias','desc','hint','encryId','deleteTime','lastEditTime','options','showControls')}
    try: w.add([{**base,'controlName':LK,'dataSource':f'${SA}$','sourceControlId':SC,'sourceControlType':29,'fieldPermission':'011','alias':'','strDefault':'00','row':9999,'col':0}],'Hidden look-up: the country of the state, for the form event of State')
    except Stop as e: say('read back late:',str(e)[:60])
    for _ in range(8):
        if LK in have(): break
        time.sleep(3); w.load()
E1=[ev('The country of the state',[cond(SA,29,8),cond(have()[LK],29,8)],[(CY,SA,SC)])]
def st(c): assert c['advancedSetting'].get('custom_event') in (None,'','[]'); c['advancedSetting']['custom_event']=json.dumps(E1)
def cy(c): assert SA in (c['advancedSetting'].get('defsource') or ''); c['advancedSetting']['defsource']=''
w.change({SA:st,CY:cy},'Choosing a state puts its country in; emptying the state keeps the country')
