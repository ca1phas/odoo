import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
F='6b2e1f9abb0a1fd6d9c6dcc1'; w=Sheet('Invoice Lines','MASTER-B23','master')
w.change({F:{'strDefault':'10'}},'shown only, for a moment, so that the platform fills the old lines when it is stored again'); time.sleep(3)
w.load(); w.change({F:{'strDefault':'00'}},'stored again'); time.sleep(25)
