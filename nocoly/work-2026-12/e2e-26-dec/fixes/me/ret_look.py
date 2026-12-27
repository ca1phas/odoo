"""Read-only: the lines of the returns of the drill in the repeats of E2E-WMS-13, who made them and when."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
LN='6ac323960e590eb436fe2dd9'; MV='6ac3228d6f62fbbb4fe6e613'
def tmpl(i): q=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':i,'getTemplate':True}); return (q.get('data') or q)['template']['controls']
def rows(ws,F,n=40,kw=''): r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'pageSize':n,'pageIndex':1,'status':1,'getType':1,'searchType':1,'keyWords':kw,'filterControls':F,'isGetWorksheet':False}); d=r.get('data') or r; return d if isinstance(d,list) else d.get('data',[])
P=rows('6aa90c161204328eb1af1b82',[],5,'WMS x2b drill'); print([ (p['rowid'][:8]) for p in P]); pid=P[0]['rowid']
M=tmpl(MV); N={c['controlName']:c for c in M}; g=lambda x,n: x.get(N[n]['controlId']) if n in N else None
def show(v):
    try: j=json.loads(v); return '; '.join(str(y.get('name') or y) if isinstance(y,dict) else str(y) for y in j)[:60]
    except Exception: return str(v)[:60]
for x in sorted(rows(MV,[{'controlId':N['Product']['controlId'],'dataType':29,'spliceType':1,'filterType':24,'values':[pid]}]),key=lambda x:x['ctime']): print('MOVE',x['ctime'][5:19],{k:show(g(x,k)) for k in('Transfer','Demand','Quantity','Status','Origin Return Move','Returned Move','Source Location','Destination Location') if k in N})
L=tmpl(LN); K={c['controlName']:c for c in L}; pc=K.get('Product') or K.get('Product Variant')
for x in sorted(rows(LN,[{'controlId':pc['controlId'],'dataType':29,'spliceType':1,'filterType':24,'values':[pid]}]),key=lambda x:x['ctime'])[-9:]:
    print('LINE',x['ctime'][5:19],{k:show(x.get(K[k]['controlId'])) for k in('Transfer','Lot/Serial Number','Quantity','Status','Picked') if k in K}, end=' ')
    r=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':LN,'rowId':x['rowid'],'pageSize':50,'pageIndex':1,'objectType':2,'filterUniqueIds':[],'controlIds':[],'lastMark':None}); Q=(r.get('data') or r); Q=Q if isinstance(Q,list) else Q.get('logs') or []; t=json.dumps(Q[-1:],ensure_ascii=False); print('made by',re.findall(r"workflowedit/([0-9a-f]{24})[^>]*>([^<]{3,80})",t)[:1])
