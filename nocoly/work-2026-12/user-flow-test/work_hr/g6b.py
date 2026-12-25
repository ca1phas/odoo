import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
ids=json.load(open('work_hr/g6.json'))
r=s.api_call('Worksheet','GetFiltersGroupByIds',{'filtersGroupIds':[ids['filter']],'appId':APP}); r=r.get('data',r) if isinstance(r,dict) else r; g=r[0] if isinstance(r,list) else r['data'][0]
fl=g['filters'][0]; R='[1,2,3,4,5,6,7,8,9,12,13,14,15,16,17,52,21,22,23,51,31,32,33]'
if (fl.get('advancedSetting') or {}).get('daterange')!=R:
    fl['advancedSetting']={'daterange':R}; s.api_call('Worksheet','SaveFiltersGroup',{'filtersGroupId':ids['filter'],'name':'','enableBtn':False,'appId':APP,'pageId':ids['page'],'filters':[fl]})
print(fl['name'],len(fl['objectControls']))
w=Sheet('Expenses'); C={n:w.c(n)['controlId'] for n in('Status','Total','To Reimburse','Paid By','Expense Date','Employee','Category')}
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); r=r.get('data',r); R=r['data'] if isinstance(r,dict) else r
from collections import defaultdict
S={x['key']:x['value'] for x in w.c('Status')['options']}; f=lambda v: float(v or 0)
def nm(v):
    try: return json.loads(v)[0]['name']
    except Exception: return '-'
A=defaultdict(float); E=defaultdict(float); T=defaultdict(float); M=defaultdict(float); K=defaultdict(float); due=0
for x in R:
    st=S.get((json.loads(x[C['Status']] or '[]') or [''])[0]); t=f(x[C['Total']]); A[st]+=t
    if st!='Refused': E[nm(x[C['Employee']])]+=t; K[nm(x[C['Category']])]+=t; M[str(x[C['Expense Date']])[:7]]+=t
    if st in('Posted','In Payment') and '709153b4' in x[C['Paid By']]: due+=f(x[C['To Reimburse']]); T[nm(x[C['Employee']])]+=f(x[C['To Reimburse']])
top=lambda d:[(a,round(b,2)) for a,b in sorted(d.items(),key=lambda i:-i[1])]
print(len(R),dict(A),'due',round(due,2),'all',round(sum(v for k,v in A.items() if k!='Refused'),2)); print(top(E)[:6]); print(top(K)[:6]); print(sorted(M.items())); print(top(T)[:8])
