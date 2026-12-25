import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
IDS=json.load(open('../nav/real/ids.json')); W=ws_id('Leads'); me='f6e0fd6a-2667-4397-a758-e7333e49f24d'
r=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':W,'getViews':True,'getTemplate':False,'appId':APP}); V={v['name']:v for v in (r.get('data',r))['views']}; REL='6aacb0f0805aef7032869597'
def ask(**k): r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'pageIndex':1,'pageSize':200,'searchType':1,'status':1,'sortControls':[],'filterControls':[],'keyWords':'',**k}); return r.get('data',r)
def flat(d):
    l=d.get('data') if isinstance(d,dict) else d; l=l or []
    if l and 'rows' in l[0]: return {json.loads(x)['rowid'] for g in l for x in g['rows']},sum(g['totalNum'] for g in l),'groups %d'%len(l)
    return {x['rowid'] for x in l if x.get('rowid')},(d.get('count') if isinstance(d,dict) else None),'plain'
allr=ask(viewId=W); allr=allr.get('data') if isinstance(allr,dict) else allr; sp=[c['controlId'] for c in Sheet('Leads').controls if c['controlName'].strip()=='Salesperson'][0]; mine={x['rowid'] for x in allr if me in str(x.get(sp))+str(x.get('ownerid'))}; print('all',len(allr),'mine',len(mine))
s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':[IDS['Salesperson - Personal Pipeline']]})
try:
    time.sleep(2)
    for n in ('All Opportunities','Pipeline','My Pipeline','Lost'):
        v=V[n]['viewId']
        for lab,k in (('grouped, as HAP asks',dict(viewId=v,kanbanIndex=1,kanbanSize=50,relationWorksheetId=REL)),('grouped, 5 a group',dict(viewId=v,kanbanIndex=1,kanbanSize=50,relationWorksheetId=REL,pageSize=5)),('type 7, same view',dict(viewId=v,getType=7))):
            d=ask(**k); ids,t,shape=flat(d); print(f"{n:18}{lab:22} code {d.get('resultCode') if isinstance(d,dict) else '-'} {shape:10} rows {len(ids):3} total {t} | not mine {len(ids-mine)}")
    d=ask(viewId='',getType=7); ids,t,shape=flat(d); print('type 7 without a view',len(ids),t,'not mine',len(ids-mine))
finally: s.api_call('AppManagement','SetDebugRoles',{'appId':APP,'roleIds':[]}); a=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':False}); a=a.get('data',a); print('back as',a['permissionType'])
