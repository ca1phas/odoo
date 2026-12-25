import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('POS Payments','POS-B13','pos')
B={"spliceType":1,"dateRange":0,"dateRangeType":0,"value":"","minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
K='b73e3f4d-9bc6-4012-8061-3d36df953cff'
for cid in ('6b1110bb6833155b66a35bd9','6b2abf4a60452c88e555b42a'):
  for dt in (11,30,9):
    for ft in (2,1,24,51):
        for val in ([K],[json.dumps([K])]):
            f={**B,'controlId':cid,'dataType':dt,'filterType':ft,'values':val}
            try:
                r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'viewId':w.id,'appId':APP,'pageIndex':1,'pageSize':5,'filterControls':[f],'notGetTotal':False}); d=r.get('data',r); n=r.get('count',len(d) if isinstance(d,list) else '?')
            except Exception as e: n='ERR '+str(e)[:60]
            print(w.c(cid)['controlName'],dt,ft,'json' if val[0][0]=='[' else 'key',n)
print(json.dumps({k:v for k,v in w.c('Order Status').items() if k in('type','sourceControlType','strDefault','enumDefault','options','dataSource','sourceControlId')})[:600])
