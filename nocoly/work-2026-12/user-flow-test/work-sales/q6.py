import sys; sys.path.insert(0,'.')
from fixlib import *
fx=lambda e: json.dumps({"type":"mdfunction","expression":e,"status":1})
K='6b2df3153c113f1770641330'
o=Sheet('Orders','SALES-B5','sales')
print(o.c('Quotation/Order Date')['advancedSetting'],o.c('Quotation/Order Date').get('default'))
o.change({'Quotation/Order Date':{'advancedSetting':{'defaulttype':'1','defaultfunc':fx(f'IF(ISBLANK(${K}$),DATEADD(DATENOW(),"+0h",2),DATEADD(DATENOW(),"+0h",2))'),'defsource':'','dynamicsrc':''}},
 'Customer Reference':{'advancedSetting':{'defaulttype':'1','defaultfunc':fx(f'IF(ISBLANK(${K}$),"","")')}}},'worked out again on a form opened with Recreate: now, and empty')
