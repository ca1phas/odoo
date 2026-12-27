"""E2E-NEW-B33, step 1: the field on Orders that says whose run is making the delivery; step 2: the line step looks before it makes an operation"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
ID='E2E-NEW-B33'; LANE='salesx'; MOVES='6ac3228d6f62fbbb4fe6e613'
w=Sheet('Orders',ID,lane=LANE); w.load(); like=next(c for c in w.controls if c['controlName']=='Delivery Check'); print('like',{k:like.get(k) for k in('type','enumDefault','fieldPermission','alias','desc','sectionId','row','col','size','advancedSetting')})
have=[c for c in w.controls if c.get('alias')=='x_delivery_busy']
if have: mark=have[0]['controlId']
else:
    new=w.add([dict(controlName='Delivery Being Made',type=2,enumDefault=like['enumDefault'],alias='x_delivery_busy',desc='Set while the delivery of the order is being made.',hint='',fieldPermission='011',sectionId=like.get('sectionId') or '',row=9999,col=0,size=like.get('size') or 12,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: the run that is making the delivery of the order'); mark=new['Delivery Being Made']
w.load(); c=next(c for c in w.controls if c['controlId']==mark); print('field',mark,{k:c.get(k) for k in('controlName','alias','fieldPermission','type','sectionId','row')})
json.dump({'mark':mark},open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b33/ids.json','w'))
# ---- the line step
g=Flow.__new__(Flow); g.wid='6b10b5ef406cffbe8a9f8afa'; g._read(); src=next(d for d in g.det.values() if d.get('name')=='Its moves still open')['filters'][0]['conditions'][0]
f=Flow('6afaa3c41a2680294a2ad934',ID,LANE); st=f.rows[0]; assert st['type']==START
def conds(n,name):
    o=[]
    for x in src:
        if x['filedValue']=='Sales Order Line': y=copy.deepcopy(x); y['conditionValues']=[ref(st['id'],st['name'],0,'','rowid','Record ID')]
        elif x['filedValue']=='Status' and 'Cancelled' in json.dumps(x['conditionValues']): y=copy.deepcopy(x)
        else: continue
        y.update(nodeId=n,nodeName=name,nodeType=7,actionId='406'); o.append(y)
    assert len(o)==2,o; return o
if not any(r['name']=='An operation the line has already' for r in f.rows):
    look=one(f,'Its kit bill of materials','An operation the line has already',MOVES,conds)
    branch(f,look,'Has the line one already?',[('No: it gets one',[[cond(look,'An operation the line has already',7,'406','rowid','Record ID',2,'8')]]),('Yes: nothing to do',None)],move=True)
f.show(); f.diff()
