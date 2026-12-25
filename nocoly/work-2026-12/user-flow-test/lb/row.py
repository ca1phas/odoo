"""python3 lb/row.py <row id>..  the turn fields of a transfer"""
import sys
from lib import *
for i in sys.argv[1:]:
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':TR,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=r.get('data',r); row=json.loads(d['rowData']); print(row.get('6ac313b75e337edf2bf1ba04'),{'now':row.get(NOW_),'since':row.get(SINCE),'run':row.get(RUN),'status':row.get(TSTATUS)})
