import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6b2dec38f628c04aa3c18bbe','HR-B8','hr'); T=Sheet('Time Off')
try:
    n2='Approved time off past the last day: ends on it'; n5='Allocations end on the last day'; dn=f.id('The last day')
    def a(d):
        e=[z for z in d['fields'] if z['fieldId']==T.c('Request End Date')['controlId']][0]; k=copy.deepcopy(e); k['fieldId']=T.c('Checked End Date')['controlId']; k.pop('alias',None)
        t={'fieldId':T.c('To Day')['controlId'],'type':6,'enumDefault':0,'fieldValue':'','isClear':False,'nodeAppType':11,'nodeId':dn,'nodeAppId':'','fieldValueId':'number_fx_id','nodeName':'The last day','fieldValueName':'Result','nodeTypeId':9,'nodeActionId':'104','sureNodeId':dn}
        d['fields']+= [k,t]
    r=f.set(n2,a); print([(z['fieldId'][-6:],z['nodeId'][-6:] if z.get('nodeId') else '',z.get('fieldValueId'),z['fieldValue']) for z in r['fields']])
    old=f.d(n5); second=copy.deepcopy(old['filters'][1]); second['spliceType']=1
    n6=f.add(n5,MANY,'Allocations without an end: end on the last day',None,action='412',ws=old['appId'])
    for g in second['conditions']:
        for c in g:
            if c.get('nodeId')==f.id(n5): c['nodeId']=n6
            c['nodeName']='Allocations without an end: end on the last day' if not c.get('nodeId') or c['nodeId']==n6 else c['nodeName']
    r=f.set(n6,{**{k:v for k,v in old.items() if k not in('name','filters')},'filters':[second]}); print([(k['filedValue'],k['conditionId'],[(v.get('controlName') or v['value']) for v in k['conditionValues']]) for g in r['filters'][0]['conditions'] for k in g])
    def b(d): d['filters']=d['filters'][:1]
    r=f.set(n5,b); print(len(r['filters']),json.dumps(r['filters'],ensure_ascii=False)[:2600])
    f.publish([n2,n5,'Allocations without an end'],'The shortened request gets its last day too; allocations with and without an end each have a step')
except BaseException:
    import traceback; traceback.print_exc(); f.drop()
