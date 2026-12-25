from fixlib import *
M=ws_id('Monthly Timesheets')
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':M,'viewId':M,'pageSize':200,'pageIndex':1,'status':1,'filterControls':[],'searchType':1,'getType':1})['data']
def n(x):
    q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':M,'rowId':x,'controlId':'6b2ac7b1ee32e0febcf08360','pageIndex':1,'pageSize':1000,'getWorksheet':False}); return len(q.get('data') or [])
print(len(r),{x['rowid'][:8]:(n(x['rowid']),x.get('6b2ac7ad3c113f17705fa22e'),str(x.get('6b2ac7ac3c113f17705fa21b'))[:34]) for x in r})
