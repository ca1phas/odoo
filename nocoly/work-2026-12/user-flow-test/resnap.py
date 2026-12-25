"""python3 resnap.py Leads,Orders   refresh the stored fields of worksheets (read-only for the app)"""
import sys,json,os
from fixlib import *
for n in sys.argv[1].split(','):
    p=f'{UAT}/snap/ws/{ws_id(n)}.json'; o=json.load(open(p)); 
    i=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':ws_id(n),'getTemplate':True,'getViews':True,'getRules':True,'getSwitchPermit':True,'appId':APP}); i=i.get('data',i)
    assert i.get('template',{}).get('controls'); print(n,len(o['info']['template']['controls']),'->',len(i['template']['controls'])); o['info']=i; json.dump(o,open(p,'w'),ensure_ascii=False)
