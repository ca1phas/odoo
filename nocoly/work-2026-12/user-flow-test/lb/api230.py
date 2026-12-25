import json
from lib import *
MO=ws_id('Manufacturing Orders'); USED='6b2e2dc1bb0a1fd6d9c6e88e'; rid='7931823a-d426-4b7c-b05b-fc2249bcd065'
LT='6ac327555e337edf2bf1bfb4'; LL='6ac327555e337edf2bf1bfaa'
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':TR,'viewId':TR,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':'KUA/IN/01819','filterControls':[],'sortControls':[],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); d=d if isinstance(d,list) else d.get('data'); t=d[0]['rowid']
ids=[]
for p in range(1,5):
    x=s.api_call('Worksheet','GetFilterRows',{'worksheetId':SML,'viewId':SML,'appId':APP,'searchType':1,'status':1,'pageSize':200,'pageIndex':p,'keyWords':'','filterControls':[{'controlId':LT,'dataType':29,'spliceType':1,'filterType':24,'values':[t],'dynamicSource':[]}],'sortControls':[],'isGetWorksheet':False}); q=x if isinstance(x,list) else x.get('data',x); q=q if isinstance(q,list) else q.get('data')
    for y in q:
        v=y.get(LL) or ''
        if v.startswith('[{'): ids.append(json.loads(v)[0]['sid'])
    if len(q)<200: break
print(len(ids),len(set(ids)))
x=subprocess.run(['hap','--profile','nocoly','worksheet','record','update',MO,rid,'-a',APP,'--fields-json',json.dumps([{'id':USED,'value':ids+ids[:3]}]),'--ignore-rules','--no-defaults'],capture_output=True,text=True); print(x.returncode,x.stderr[-200:])
n=0;S=set()
for p in range(1,9):
    x=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':MO,'rowId':rid,'controlId':USED,'pageIndex':p,'pageSize':200,'getWorksheet':False}); q=x if isinstance(x,list) else x.get('data',x); q=q if isinstance(q,list) else q.get('data') or []; n+=len(q); S|={y['rowid'] for y in q}
    if len(q)<200: break
print('stored',n,len(S))
