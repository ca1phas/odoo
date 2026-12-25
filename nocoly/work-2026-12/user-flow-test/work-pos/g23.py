from fixlib import *
w=Sheet('POS Configs','POS-B23','pos')
f="DATEADD(DATENOW(),CONCAT(\"-\",DAY(DATENOW())-1,\"d\"),1)"
t="DATEADD(DATEADD(DATEADD(DATENOW(),CONCAT(\"-\",DAY(DATENOW())-1,\"d\"),1),\"+1M\",1),\"-1d\",1)"
g=lambda e:{'advancedSetting':{'defaulttype':'1','defsource':'','defaultfunc':json.dumps({'type':'mdfunction','expression':e,'status':1})}}
w.change({'Consolidate From':g(f),'Consolidate To':g(t)},'a new shop starts with the month it was made in as its first period to consolidate')
