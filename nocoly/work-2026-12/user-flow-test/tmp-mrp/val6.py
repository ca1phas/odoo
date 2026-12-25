import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Product Variants','WMSB-B6, WMSD-B1, WMSD-B2','mrp')
OH='$6b10cb0be65be97d24808ef4$'; COST='$6aa90c69f363582dd37a6229$'; EX='$6b2df52fee32e0febcf4f610$'; VQ='$6b2df52fee32e0febcf4f611$'
ex=lambda e: json.dumps({'type':'mdfunction','expression':e,'status':1})
w.change({'Unit Value (Service)':{'dataSource':ex(f'IF(ISBLANK({COST}),0,IF(ISBLANK({EX}),{COST},IF(ABS({EX}-{COST})<0.0051,{EX},{COST})))')},
 'Quantity to Value (Service)':{'dataSource':ex(f'IF(ISBLANK({VQ}),IF(ISBLANK({OH}),0,{OH}),{VQ})')}},'formulas written so that every record gets its figure')
