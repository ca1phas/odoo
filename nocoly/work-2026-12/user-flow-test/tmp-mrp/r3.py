import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
from collections import Counter
i=ctrls('BoM Lines'); i=i.get('data',i); c=[x for x in i['template']['controls'] if x['controlName']=='Component Tracking (Service)'][0]
r=rows('6b200b8a6833155b66a63a1a'); print(len(r),Counter(str(x.get(c['controlId'])) for x in r))
print('=====BoM Lines'); show_cols('BoM Lines'); print('=====BoM'); show_cols('Bills of Materials')
