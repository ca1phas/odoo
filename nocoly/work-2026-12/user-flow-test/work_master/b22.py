import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
r=Role('Member','MASTER-B22')
try:
    assert r.old['userIds']==['acc9a8e2-f7e7-4038-8bcd-b4dd0fb89a57']
    for k in('gneralShare','generalImport','generalExport'): r.m[k]['enable']=False
    for w in('Invoices','Invoice Lines','Payments'):
        x=r.sheet(w); x['readLevel']=x['editLevel']=x['removeLevel']=20; x['canAdd']=False
        for v in x['views']: v['canRead']=v['canEdit']=v['canRemove']=False
    for k,v in sorted(r.plan().items(),key=str): print('  ',k,str(v)[:130])
    r.save('no longer reads or adds Invoices, Invoice Lines and Payments; no import, export or sharing')
except BaseException: r.drop(); raise
