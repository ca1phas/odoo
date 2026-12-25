"""every worksheet: alias, switches, fields (type, hidden) and views, straight from the app"""
import json,concurrent.futures as cf,time
from hap_cli.core.session import Session
s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; D=json.load(open('buttons_live.json'))['sheets']
def one(i):
    for k in range(3):
        try:
            d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':i,'getTemplate':True,'getViews':True,'getSwitchPermit':True,'appId':APP}); d=d.get('data',d)
            return i,{'name':d['name'],'alias':d.get('alias'),'desc':d.get('desc') or d.get('resume') or '','switches':{x['type']:x['state'] for x in d.get('switches') or []},'swv':{x['type']:len(x.get('viewIds') or []) for x in d.get('switches') or []},'allowAdd':d.get('allowAdd'),
              'fields':[[c['controlId'],c['controlName'],c['type'],c.get('fieldPermission') or '111',c.get('attribute')] for c in d['template']['controls']],'views':[[v['viewId'],v['name'],v['viewType'],len(v.get('filters') or []),(v.get('advancedSetting') or {}).get('showhide') or ''] for v in d['views']],'count':d.get('count')}
        except Exception as e: err=str(e); time.sleep(1)
    return i,{'err':err[:100]}
with cf.ThreadPoolExecutor(6) as ex: W=dict(ex.map(one,D))
json.dump(W,open('sheets_live.json','w'),ensure_ascii=False); bad=[i for i,v in W.items() if 'err' in v]; print(len(W),'read, failed',len(bad)); x=W['6aa90facf363582dd37a62f7']; print(x['alias'],x['switches'],x['swv']); print('no alias:',[v.get('name') for v in W.values() if not v.get('alias')])
