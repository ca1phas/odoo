import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6aa9117ce589b8933dd933da','MASTER-B8','sales')
def ch(d): d['triggerId']='2'; d['assignFieldIds']=['6aa8ea0c4a22ad87b728cf0c']
try:
    f.set('When a product is created',ch); d=f.d('When a product is created'); print(d.get('triggerId'),d.get('assignFieldIds'),len(d.get('operateCondition') or []))
    print(f.publish(['When a product is created'],'starts also when a product without a variant gets its name'))
except BaseException as e:
    print('ERR',repr(e)); f.drop()
