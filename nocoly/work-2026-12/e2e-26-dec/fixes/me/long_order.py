"""Read-only: how fast the operations of the newest 100-line order come (E2E-NEW-22)."""
import sys,time; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
TR='6ac303825e337edf2bf1b7b4'; MV='6ac3228d6f62fbbb4fe6e613'
def rows(ws,F,kw='',n=5): r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':n,'pageIndex':1,'status':1,'getType':1,'searchType':1,'keyWords':kw,'filterControls':F,'isGetWorksheet':False}); d=r.get('data') or r; return d if isinstance(d,list) else d.get('data',[])
w=Sheet('Transfers','CHECK',lane='servicex'); ct=w.c('Contact'); SC=next(c for c in w.controls if c['controlName']=='Status' and c.get('options')); st={o['key']:o['value'] for o in SC['options']}; nm=next(c for c in w.controls if c.get('attribute')==1)['controlId']
P=[p for k in ('x3b','x3') for p in rows(ct['dataSource'],[],f'NEW {k} Long Buyer',3)]; T=[]
for p in P: T+=rows(TR,[{'controlId':ct['controlId'],'dataType':29,'spliceType':1,'filterType':24,'values':[p['rowid']]}],n=5)
t=max(T,key=lambda x:x['ctime']); print('delivery',t.get(nm),'made',t['ctime'][11:19]); last=-1; E=time.time()+float(sys.argv[1])*60
while time.time()<E:
    n=s.api_call('Worksheet','GetFilterRowsTotalNum',{'worksheetId':MV,'viewId':MV,'appId':APP,'filterControls':[{'controlId':'6ac327555e337edf2bf1bf5c','dataType':29,'spliceType':1,'filterType':24,'values':[t['rowid']]}],'keyWords':'','searchType':1,'status':1,'getType':1}); n=n.get('data') if isinstance(n,dict) else n
    x=rows(TR,[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'values':[t['rowid']]}],n=1); z=x[0] if x else t
    if n!=last: print(now().strftime('%H:%M:%S'),'operations',n,'| status',st.get((json.loads(z.get(SC['controlId']) or '[""]') or [''])[0])); last=n
    if str(n)>='100' and len(str(n))>=3: break
    time.sleep(20)
