import json,sys
from hap_cli.core.session import Session
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
s=Session.load('nocoly');m={r['name']:r for r in json.load(open('snap/menu.json')) if r['type']==0}
for n in sys.argv[2:]:
    b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':m[n]['id'],'appId':APP})
    for x in b:
        if sys.argv[1].lower() in x['name'].lower(): print(n,'|',x['name'],x['btnId'],'views',x.get('displayViews'),'all',x.get('isAllView'),'show',x.get('showType'),'filters',json.dumps(x.get('filters'))[:500],'desc',x.get('desc'))
