import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
T=Sheet('Tasks','PRJ-B8','service'); CU=T.c('Customer')['controlId']
print('uses Customer:',[c['controlName'] for c in T.controls if c['controlId']!=CU and CU in json.dumps([c.get('advancedSetting'),c.get('dataSource'),c.get('sourceControlId')])],[r['name'] for r in T.rules() if CU in json.dumps(r)])
f=Flow('6b2a8874becccd95cf70d160','PRJ-B9','service')
print(json.dumps(f.d('The project\'s customer on the task'))[:100])
for n in ('Whose customer goes on its hours?','The task\'s own','The project\'s','Its stage, if the project has it','No project, no stage'):
    d=f.d(n); print(n,json.dumps(_clean(d) if '_clean' in globals() else d,ensure_ascii=False)[:900])
unlock('6b2a8874becccd95cf70d160')
