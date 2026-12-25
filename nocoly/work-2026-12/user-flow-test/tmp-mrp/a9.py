import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6ac5b655acc2cad9b0361e64','WMSB-B1','mrp'); f.show(); print(f.code('Count')); 
print([(i['name'],i['value'][-60:]) for i in f.d('Count')['inputDatas']])
