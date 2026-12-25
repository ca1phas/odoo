from fixlib import *
w=Sheet('Activity Plan Launches','MASTER-B4',lane='master')
r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':w.id,'getControlType':9}); r=r.get('data',r)
for x in r.get('controls',[]):
  if 'ount' in x['controlName']: print(x['controlName'],x.get('deleteTime'),x.get('deleteAccountId'),x.get('desc'))
