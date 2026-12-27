"""E2E-CRM-B1, the same fault on the other fields of a lead: an emptied Contact emptied address, website and job position too (Odoo keeps them: crm_lead._prepare_address_values_from_partner)"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from master_b1 import *
CON='6aad117a805aef703286ac4d'; w=Sheet('Leads','E2E-CRM-B1','salesr'); ct={c['controlId']:c for c in Sheet('Contacts').controls}
def src(c):
    try: e=json.loads((c.get('advancedSetting') or {}).get('defsource') or '[]')
    except Exception: return None
    return e[0]['cid'] if len(e)==1 and e[0].get('rcid')==CON else None
T={c['controlName']:(c['controlId'],c['type'],src(c)) for c in w.controls if src(c)}; say({k:(v[1],ct[v[2]]['controlName']) for k,v in T.items()})
want=['Street','Street 2','City','ZIP','State','Country','Website','Job Position']; assert sorted(T)==sorted(want),sorted(T)
LN={k:f"Contact's {k.lower() if k!='ZIP' else 'ZIP'} (Service)" for k in want}; have=lambda: {c['controlName']:c['controlId'] for c in w.controls}
if not any(n in have() for n in LN.values()):
    t=w.c("Contact's email (Service)"); base={k:v for k,v in t.items() if k not in ('controlId','sourceControl','relationControls','alias','desc','hint','encryId','deleteTime','lastEditTime','options','showControls')}
    try: w.add([{**base,'controlName':LN[k],'sourceControlId':T[k][2],'sourceControlType':T[k][1],'fieldPermission':'011','alias':'','strDefault':'00','row':9999,'col':0} for k in want],'Hidden look-ups: address, website and job position of the contact, for the form event of Contact')
    except Stop as e: say('read back late:',str(e)[:60])
    for _ in range(8):
        if all(n in have() for n in LN.values()): break
        time.sleep(3); w.load()
L={k:have()[LN[k]] for k in want}; say(len(w.controls),'fields')
def two(name,anyof,items):      # Contact is not empty AND any of these is not empty
    e=ev(name,[cond(CON,29,8)],items); g=e['eventActions'][0]['filters'][0]['filterItems']; g[0]['spliceType']=1; h=copy.deepcopy(g[0]); h['spliceType']=1; h['groupFilters']=[{**cond(i,t,8),'spliceType':2} for i,t in anyof]; g.append(h); return e
adr=['Street','Street 2','City','ZIP','State','Country']
new=[two('The address of the contact',[(L[k],T[k][1]) for k in adr],[(T[k][0],CON,T[k][2]) for k in adr])]+[ev(f'The {k.lower()} of the contact',[cond(CON,29,8),cond(L[k],T[k][1],8)],[(T[k][0],CON,T[k][2])]) for k in ('Website','Job Position')]
def con(c):
    a=c['advancedSetting']; E=json.loads(a['custom_event']); assert [e['eventActions'][0]['eventName'] for e in E]==['The email of the contact','The phone of the contact'],E; a['custom_event']=json.dumps(E+new)
def off(c): assert src(c); c['advancedSetting']['defsource']=''
w.change({CON:con,**{T[k][0]:off for k in want}},'Address, website and job position of the chosen contact come by the form event, only when the contact has them; emptying the contact keeps what stands there')
