import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
A='6b2039606833155b66a64bfd'
def fld(src):
    c=copy.deepcopy(src); c.pop('sourceControl',None); c.pop('controlId')
    c.update(controlName='Vehicle in use (Service)',alias='x_vehicle_active',sourceControlId=A,sourceControlType=36,strDefault='00',fieldPermission='011',desc='',hint='',row=9999,col=0,size=6)
    return c
w=Sheet('Contracts','SVC-B6','service'); w.add([fld(w.c('Vehicle name'))],'whether the vehicle of the contract is still in use')
v=Sheet('Services','SVC-B6','service'); src=v.c('Last odometer (Service)'); print({k:x for k,x in src.items() if x and k!='sourceControl'})
v.add([fld(src)],'whether the vehicle of the visit is still in use')
