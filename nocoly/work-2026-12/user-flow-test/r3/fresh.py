import json,sys
from hap_cli.core.session import Session
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
m={r['name']:r for r in json.load(open('snap/menu.json')) if r['type']==0}
s=Session.load('nocoly')
for n in ['Purchase Orders','Purchase Order Lines','Contacts','Invoices','Products','Orders','Transfers']:
    if n not in m: print('no',n); continue
    i=m[n]['id']
    d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':i,'getTemplate':True,'getViews':True,'getRules':True,'appId':APP})
    json.dump(d,open(f'r3/{i}.json','w')); print(n,i,len(d['template']['controls']),[v['name'] for v in d['views']][:14])
