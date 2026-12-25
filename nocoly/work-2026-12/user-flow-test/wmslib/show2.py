import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for i in sys.argv[1:]:
    try:
        f=Flow(i,'WMSB-B7','wms2'); print('=====',i); f.show()
        try: f.drop()
        except BaseException as e: print('drop',e)
    except BaseException as e: print(i,'STOP',e)
