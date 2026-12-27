"""E2E-PRJ-B2: Upselling Opportunity is written only when it is not there yet, so that the new workflow starts once per change (Odoo: _origin.invoice_status != 'upselling')"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
IS='6ab0c5eae54d2a34fa4e8131'; UP='95b10f68-72da-466f-80e5-1e43d694249e'; Q='Is it one already?'
for wid in sys.argv[1:]:
    f=Flow(wid,'E2E-PRJ-B2',lane='salesr')
    try:
        if any(r['name']==Q for r in f.rows): say('done already'); f.drop(); continue
        y=f.id('Every product line is invoiced or upselling'); o=f.id('Get the order as it now stands'); act=f.id('Set Upselling Opportunity'); had=set(f.nodes)
        f.add(y,BRANCH,Q,extra={'gatewayType':2,'moveType':1}); p=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(p)==2,p
        order=[r['id'] for r in f.rows]; a=[x for x in p if order.index(x)<order.index(act)][-1]; b=[x for x in p if x!=a][0]
        con=[[dict(nodeId=o,nodeName='Get the order as it now stands',nodeType=7,appType=1,actionId='406',filedId=IS,filedValue='Invoice Status',filedTypeId=11,enumDefault=0,conditionId='2',conditionValues=[{'value':{'key':UP,'value':'Upselling Opportunity'}}])]]
        f.set(a,lambda d:d.update(name='No, it becomes one now',operateCondition=con,conditions=con)); f.set(b,lambda d:d.update(name='Yes, nothing changes',operateCondition=[],conditions=[]))
        f._read(); [say('  '*r['depth']+'- '+r['name']) for r in f.rows[f.rows.index(next(r for r in f.rows if r['id']==y)):]]; say([[(c['filedValue'],c['conditionId'],[v['value'] for v in c['conditionValues']]) for c in g] for g in f.d(a)['conditions']])
        f.publish([Q,'No, it becomes one now','Yes, nothing changes'],'Upselling Opportunity is written only when it was not there yet')
    except BaseException: f.drop(); raise
