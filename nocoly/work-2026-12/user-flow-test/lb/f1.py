from fixlib import *
w=Sheet('Transfer','WMSB-B7','wmsb')
have={c['controlName']:c['controlId'] for c in w.controls}
T=copy.deepcopy(w.c('Reservation Run (Service)')); Nn=copy.deepcopy(w.c('Reservation Commit Marker'))
def base(t,**k):
    c={x:v for x,v in t.items() if x not in ('controlId','createTime','lastEditTime','id','_id','relationControls','sourceControl')}
    c.update(k); return c
new=[]
if 'Reserving Now (Service)' not in have: new.append(base(T,controlName='Reserving Now (Service)',alias='x_reserving',desc='The reservation that is at work on this transfer. Another one waits until this is empty.',fieldPermission='011'))
if 'Reserving Since (Service)' not in have: new.append(base(Nn,controlName='Reserving Since (Service)',alias='x_reserving_since',desc='When the reservation at work took its turn.',fieldPermission='011',row=9999,col=0,size=6))
if new: print(w.add(new,'two hidden helper fields: which reservation is at work on a transfer, and since when'))
w.load()
for n in ('Reserving Now (Service)','Reserving Since (Service)'):
    c=w.c(n); print(n,c['controlId'],c['type'],c.get('alias'),c.get('fieldPermission'),c.get('row'),c.get('sectionId'),c.get('dot'),c.get('desc'))
