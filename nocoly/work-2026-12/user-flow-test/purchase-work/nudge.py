import sys
from fixlib import *
# nudge.py <Worksheet> <json of new fields>: saves the filters of roll-ups away and back, so that old records are computed
w=Sheet(sys.argv[1],'PURCHASE-B18','purchase'); ids=[i for i in sys.argv[2:]]
keep={i:w.c(i)['advancedSetting']['filters'] for i in ids}
w.change({i:{'advancedSetting':{'filters':''}} for i in ids},'roll-ups computed for old records, step 1')
w.change({i:{'advancedSetting':{'filters':keep[i]}} for i in ids},'roll-ups computed for old records, step 2 (as before)')
print(all(w.c(i)['advancedSetting']['filters']==keep[i] for i in ids))
