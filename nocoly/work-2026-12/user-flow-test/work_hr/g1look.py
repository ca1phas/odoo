import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from wms3_idx import idx
w=Sheet('Job Positions','HR-G1','hr')
for c in w.controls: print(c['controlId'],c['type'],c['controlName'],c.get('alias'),c.get('fieldPermission'),c.get('required'),c.get('row'),c.get('col'),c.get('sectionId'),(c.get('dataSource') or '')[:90])
print([(x['customeIndexName'],x['indexStateId']) for x in idx(w.id)])
print([(x['name'],x.get('disabled')) for x in w.rules()])
print([(v['name'],v['viewId']) for v in w.views()])
sys.path.insert(0,'/home/user/odoo/nocoly/build')
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w.id,'appId':APP,'viewId':w.id,'pageIndex':1,'pageSize':500,'searchType':1,'status':1}); d=r.get('data',r); rows=d['data'] if isinstance(d,dict) else d
from collections import defaultdict
N,D,C,A=[w.c(x)['controlId'] for x in ('Job Position','Department','Company','Active')]
def nm(v):
    try: return ','.join(x.get('name','')+':'+x.get('sid','')[:8] for x in json.loads(v)) if v else ''
    except Exception: return str(v)
g=defaultdict(list)
for x in rows: g[(x.get(N),nm(x.get(D)),nm(x.get(C)))].append((x['rowid'][:8],x.get(A)))
print(len(rows)); [print(k,v) for k,v in g.items() if len(v)>1]
for x in rows: print(x['rowid'][:8],x.get(N),'|',nm(x.get(D)),'|',nm(x.get(C)),'|',x.get(A)) if len(rows)<40 else None
# computed text examples
import glob
