import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/../service/fx')
from b6r import *
ids=json.load(open(UAT+'/work_project/ids.json')); w=Sheet('Contracts'); nm={c['controlId']:c['controlName'] for c in w.controls}
r=[x for x in rows('Contracts') if x['rowid']==ids['cB6']][0]
print({nm[k]:r.get(k) for k in nm if nm[k] in ('Status','Expiring Soon','Look again on day','Told of','Costs made up to','Costs made from','Vehicle in use (Service)','Responsible')})
def inview(n,vid,i):
    q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(n),'viewId':vid,'appId':APP,'pageSize':200,'pageIndex':1,'status':1,'filterControls':[],'sortControls':[],'keyWords':'','isGetWorksheet':False}); d=q.get('data',q); d=d.get('data') if isinstance(d,dict) else d
    return i in [x['rowid'] for x in d],len(d)
print('Contracts',inview('Contracts','6b203a797b41a95eb722cc3a',ids['cB6']),'Expiring',inview('Contracts','6b203a796833155b66a64c7d',ids['cB6']),'All',inview('Contracts','6b2039876833155b66a64c4c',ids['cB6']))
if 'sB6' in ids: print('Services',inview('Services','6b2039917b41a95eb722cc0f',ids['sB6']),'All',inview('Services','6b2df2fbee32e0febcf4f5a8',ids['sB6']))
