from fixlib import *
w=Sheet('Storage Capacity Lines','WMS-B1','wms3')
for n in ['Category and Product or Package Type (Service)','Storage Category','Product','Package Type']:
    c=w.c(n); print(n,c['controlId'],c['type'],c.get('dataSource'),json.dumps(c.get('advancedSetting'))[:700], c.get('fieldPermission'))
print('RULES')
for r in w.rules():
    print(r.get('ruleId'),r.get('name'),r.get('type'),r.get('checkType'),r.get('disabled'),json.dumps(r.get('filters'))[:300])
r=s.api_call('Worksheet','GetRowIndexes',{'worksheetId':w.id,'appId':APP}); print(json.dumps(r)[:1200])
from hap_cli.core import record as R
print([c['controlName']+':'+str(c['type'])+':'+str(c.get('fieldPermission'))+':'+str(c.get('required')) for c in w.ctrls] if hasattr(w,'ctrls') else vars(w).keys())
