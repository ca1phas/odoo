from fixlib import *
from wms_codetest import resume
f=resume('purchase-work/b11.pkl','6ac5be1dacc2cad9b036c5d4','MRP-B11')
f.publish(['Which bill of materials?','How much is made, and for whom?','The operation the rule was made for','The transfer of that operation','The sales order of its transfer','The manufacturing order of that operation','The sales order of its manufacturing order'],'A manufacturing order made for one operation (Replenish on Order) names the sales order of that operation')
