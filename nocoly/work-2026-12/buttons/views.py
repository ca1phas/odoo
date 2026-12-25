# in which views each button is offered, on the record page and in the list; and the groups the views already have
import sys,json,collections,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/'; B=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/dates/buttons_all.json')); W=[]
for b in B:
    if (b['ws'],b['wsId']) not in W: W.append((b['ws'],b['wsId']))
def one(w):
    for k in range(3):
        try:
            d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':w[1],'getTemplate':False,'getViews':True,'appId':APP}); d=d.get('data',d); break
        except Exception as e: err=e
    return w,[{'id':v['viewId'],'name':v['name'],'type':v['viewType'],**{k:(v.get('advancedSetting') or {}).get(k) for k in('detailgroup','listgroup','detailbtns','listbtns','actioncolumn')}} for v in d['views']]
with cf.ThreadPoolExecutor(3) as ex: V=dict((w[0],v) for w,v in ex.map(one,W))
json.dump(V,open(D+'views.json','w'),ensure_ascii=False); print(len(V),'worksheets',sum(len(v) for v in V.values()),'views; keys in use',{k:sum(1 for l in V.values() for v in l if v.get(k)) for k in('detailgroup','listgroup','detailbtns','listbtns','actioncolumn')})
for w,l in V.items():
    for v in l:
        g=json.loads(v.get('detailgroup') or '[]'); n=[x['name'] for x in g if x.get('type')=='group']
        if n: print(w,'>',v['name'],'groups on the record page:',n)
print(collections.Counter(str(sorted((b.get('advancedSetting') or {}).keys())) for b in B)); print([(b['ws'],b['name'],b.get('isAllView'),b.get('displayViews'),(b.get('advancedSetting') or {}).get('detailviews'),(b.get('advancedSetting') or {}).get('listviews')) for b in B if not b.get('isAllView')])
