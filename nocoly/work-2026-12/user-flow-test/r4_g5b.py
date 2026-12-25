from fixlib import *
W='6b2ac0e6ffa867db91903b4f'; L=Sheet('Leads'); C=Sheet('Contacts')
f=Flow(W,'CRM-G5','crm'); T='6b2ac0e6ffa867db91903b50'
ADDR=['Street','Street 2','City','ZIP','Website']; REL=['Country','State']
def fill(names):
    def ch(d):
        by={x['fieldId']:x for x in d['fields']}
        for n in names+REL:
            x=by[C.c(n)['controlId']]; l=L.c(n)
            if n in REL: x.update(nodeId=T,sureNodeId=T,nodeAppType=8,nodeAppId=L.id,nodeTypeId=0,fieldValueId=l['controlId'],fieldValueType='29',fieldValue='',notEmptyActionField=False,nodeName='Button Trigger',fieldValueName=n)
            else: x.update(fieldValue=f"${T}-{l['controlId']}$",fieldValueId=l['controlId'],fieldValueType='2',notEmptyActionField=False)
    return ch
S=['Make the company','Make the person','Make the company with its email','Make the person alone','Make a contact with the name of the opportunity']
try:
    for n in S: f.set(n, fill(ADDR+([] if 'company' in n else ['Job Position'])))
    f.publish(S,'the contact made from an opportunity gets its address, website and job position')
except BaseException as e: print('ERR',e); f.drop(); raise
