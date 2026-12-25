import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *; from five import cell
I=ws_id('Invoices'); tot=0;n=0
for pg in range(1,5):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':I,'viewId':'6b2aba8e4c38d63d3e7f4d3f','appId':APP,'pageIndex':pg,'pageSize':100,'searchType':1,'status':1}); d=r.get('data',r) if isinstance(r,dict) else r
    if not d: break
    n+=len(d); tot+=sum(int(x.get('6aaa2baae43d174ab3749de9') or 0) for x in d if str(x.get('6aaa2baae43d174ab3749de9') or '0').isdigit())
print('my invoices',n,'their lines',tot)
NM='Salesperson - Personal Pipeline'
r=Role(NM,'MASTER-B23')
try:
    cell(r.sheet('Invoice Lines'),(100,0,0),False,['My Invoice Lines'])
    for k,v in sorted(r.plan().items(),key=str): print('  ',k,str(v)[:120])
    r.save('reads the lines of own customer invoices, through the list My Invoice Lines')
except BaseException: r.drop(); raise
for n in ('Sales Manager','Purchase User','Accountant','Invoicing','Member'):
    sh=[x for x in model(ids()[n])['sheets'] if x['sheetName']=='Invoice Lines'][0]; print(n,sh['readLevel'],[(v['viewName'],v['canRead']) for v in sh['views']],[f['notRead'] for f in sh['fields'] if 'salesperson' in f['fieldName']])
