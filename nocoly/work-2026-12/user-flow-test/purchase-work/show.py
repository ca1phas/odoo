from fixlib import *
import sys
# read only: no lock kept
for i in sys.argv[1:]:
    print('#####',i, wf_info(i))
    f=Flow(i,'PURCHASE-B9','purchase')
    f.show(); unlock(i)
