"""python3 groups_apply.py set <worksheet>… | listonly | back <file>     writes the button menus into every view of the worksheets; only that one setting changes"""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons'); A=sys.argv[1:]
from btnlib import *; import groups as g
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/'; IDS={b['ws']:b['wsId'] for b in json.load(open(D+'buttons_after.json'))}
def views(w): d=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':w,'getTemplate':False,'getViews':True,'appId':APP}); return d.get('data',d)['views']
SKIP={'lastModified','updateTime'}
def one(ws):
    w=IDS[ws]; LAY={'detailgroup':json.dumps(g.layout(ws),ensure_ascii=False),'listgroup':json.dumps(g.listlayout(ws),ensure_ascii=False)}; V=views(w); json.dump(V,open(f'{SAVED}views-{w}.{now():%d%H%M%S}.json','w'),ensure_ascii=False); n=0
    for v in V:
        ch={k:x for k,x in LAY.items() if (v.get('advancedSetting') or {}).get(k)!=x}
        if not ch: continue
        s.api_call('Worksheet','SaveWorksheetView',{'appId':APP,'worksheetId':w,'viewId':v['viewId'],'editAttrs':['advancedSetting'],'editAdKeys':list(ch),'advancedSetting':ch}); n+=1
    N={v['viewId']:v for v in views(w)}; bad=[]
    for v in V:
        a=N[v['viewId']]; x,y=dict(v.get('advancedSetting') or {}),dict(a.get('advancedSetting') or {}); got={k:y.pop(k,None) for k in LAY}; [x.pop(k,None) for k in LAY]
        if got!=LAY: bad.append((v['name'],'not stored'))
        d=[k for k in set(x)|set(y) if x.get(k)!=y.get(k)]+[k for k in set(v)|set(a) if k not in SKIP and k!='advancedSetting' and v.get(k)!=a.get(k)]
        if d: bad.append((v['name'],'also changed',d))
    print(ws,len(V),'views,',n,'written',bad or 'nothing else changed',flush=True); change_log(kind='view',id=w,name=ws,finding='BUTTONS',lane='main',steps=[v['name'] for v in V],what='order and menus of the buttons, on the record page and above ticked rows',before='S/buttons/backup/views-'+w,backup='views')
if A[0]=='set':
    for ws in A[1:]: one(ws)
elif A[0]=='listonly':
    for ws,names in g.LISTONLY.items():
        w=IDS[ws]; ids=[v['viewId'] for v in views(w)]
        for b in buttons(w):
            if b['name'] in names and b.get('isBatch'):
                a,moved,missed=save(w,b,{'isAllView':0,'displayViews':[],'advancedSetting':{**(b.get('advancedSetting') or {}),'detailviews':'[]','listviews':json.dumps(ids)}}); print(ws,b['name'],'only in lists | moved',moved,'missed',missed)
                change_log(kind='button',id=b['btnId'],name=f"{ws}: {b['name']}",finding='BUTTONS',lane='main',steps=[],what='offered in the lists only, for the ticked rows',before='on the record page too',backup='S/buttons/backup')
