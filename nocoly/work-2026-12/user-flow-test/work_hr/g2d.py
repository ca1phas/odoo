import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
W='6b270906fde3866cd898eaca'; WP='6b202bb2e65be97d24838e6d'; PH='6aa8a452f363582dd37a50da'
C='The phone number without an extension'; U="The employee's work contact"
f=Flow(W,'HR-G2','hr2')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==START); u=f.id(U)
    print([(x['fieldId'],x.get('type'),x.get('fieldValueId'),x.get('fieldValue'),x.get('nodeId')) for x in f.d(u)['fields']])
    c=f.add(st,CODE,C,action='102')
    f.set(c,{'actionId':'102','inputDatas':[{'name':'phone','value':f'${st}-{WP}$'}],'code':open(f'{UAT}/work_hr/g2phone.js').read(),'testMap':{},'version':'','maxRetries':1})
    f.results(c,{'phone':'03-5555 0633 ext 12'})
    def up(d):
        l=[x for x in d['fields'] if x['fieldId']==PH]; assert len(l)==1
        x=l[0]; x.update(nodeId=c,sureNodeId=c,nodeName=C,fieldValueId='phone',fieldValueName='phone',fieldValueType='2',nodeTypeId=14,nodeAppId='',fieldValue=''); x.pop('nodeAppType',None)
    f.set(U,up); f.show(); print(f.check()[1][:120])
    if 'pub' in sys.argv: f.publish([C,U],"an extension or a second number behind the work phone is left out of the new contact's phone")
    else: f.drop()
except BaseException: f.drop(); raise
