"""E2E-SVC-B8: Parts Availability of a repair follows the number of operations of its parts transfer that are not ready.
Before, it followed the highest level of the lines, a total that hangs on look-ups: when two parts changed in the same moment HAP left one line out and the repair said "Available" with a part missing."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Repair Orders','E2E-SVC-B8',lane='servicex'); NAME='Parts Not Ready (Service)'; PT='6b20174da62994a5e39a44a2'; NR='6b29f3a63c113f17705ecd50'; S='6b20174da62994a5e39a4490'; L='6b2e8680bb0a1fd6d9c71024'
have={c['controlName']:c['controlId'] for c in w.controls}
if NAME not in have:
    q=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':'6b201759050e3b2a11d0d64e','getTemplate':True}); b=next(c for c in (q.get('data') or q)['template']['controls'] if c['controlId']=='6b2e85d74c38d63d3e841f8a'); print('pattern',b['controlName'],b.get('strDefault'),b.get('dataSource'),b.get('sourceControlId'))
    n={k:v for k,v in b.items() if k not in ('controlId','sourceControl','relationControls','lastEditTime','deleteTime','worksheetId','sourceEntityName','row','col')}
    n.update(controlName=NAME,dataSource=f'${PT}$',sourceControlId=NR,alias='x_parts_not_ready',fieldPermission='011',required=False,desc='',hint='',strDefault=b.get('strDefault') or '00',size=6)
    w.add([n],'hidden: how many operations of the parts transfer are not ready'); w.load(); have={c['controlName']:c['controlId'] for c in w.controls}
if NAME not in have: raise SystemExit('the field is not to be read yet: look again after another small change, do not add it twice')
N=have[NAME]; c=w.c(NAME); print(N,c['type'],c['dataSource'],c['sourceControlId'],c['fieldPermission'],c.get('strDefault'))
new=f'IF(OR(${S}$=="Confirmed",${S}$=="Under Repair"),IF(CONCAT(${L}$,"")=="","",IF(CONCAT(${N}$,"")=="",IF(${L}$==2,"Not available",IF(${L}$==1,"Available","")),IF(${L}$>0,IF(${N}$>0,"Not available","Available"),""))),"")'
def f(c): d=json.loads(c['dataSource']); print('was',d['expression']); d['expression']=new; c['dataSource']=json.dumps(d,ensure_ascii=False); return c
if json.loads(w.c('Parts Availability')['dataSource'])['expression']!=new: w.change({'Parts Availability':f},'follows the operations of the parts transfer that are not ready'); w.load()
print('now',json.loads(w.c('Parts Availability')['dataSource'])['expression']==new)
