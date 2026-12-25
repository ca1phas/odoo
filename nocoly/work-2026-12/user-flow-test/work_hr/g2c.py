import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import fixlib
EM=ws_id('Employees'); W='6b2e1784f628c04aa3f24e75'; st='6b2e1784f628c04aa3f24e76'; WP='6b202bb2e65be97d24838e6d'
C='The phone number without an extension'; U='The new phone on the contact'; SN='An employee is made, or the work email or work phone changes'
fixlib.QUIET_MIN=0 if False else fixlib.QUIET_MIN
f=Flow(W,'HR-G2','hr')
try:
    f.set(st,lambda d:d.update(triggerId='2',name=SN))
    c=f.add('6b2e1794f628c04aa3f2503a',CODE,C,action='102')
    f.set(c,{'actionId':'102','inputDatas':[{'name':'phone','value':f'${st}-{WP}$'}],'code':open(f'{UAT}/work_hr/g2phone.js').read(),'testMap':{},'version':'','maxRetries':1})
    f.results(c,{'phone':'03-5555 0633 ext 12'})
    def up(d):
        x=d['fields'][0]; x.update(nodeId=c,sureNodeId=c,nodeName=C,fieldValueId='phone',fieldValueName='phone',fieldValueType='2',nodeTypeId=14,nodeAppId='',fieldValue=''); x.pop('nodeAppType',None)
    f.set(U,up)
    f.show(); print(json.dumps(f.d(U)['fields'],ensure_ascii=False)[:900]); print(f.d(st).get('triggerId'),f.d(st).get('assignFieldIds'),len(json.dumps(f.d(st).get('operateCondition') or '')),f.d(c).get('inputDatas')); print(f.code(c)[:80]); print(f.check())
    if 'pub' in sys.argv: f.publish([SN,C,U],'also starts for a new employee that has a work contact already; an extension behind the phone number is left out')
    else: f.drop()
except BaseException: f.drop(); raise
