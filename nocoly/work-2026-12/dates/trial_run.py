import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _wf,_fn,_ws
W='6b2ad4f960452c88e555ba8b'; sh=Sheet(W,'DATES','dates'); i={c['controlName']:c['controlId'] for c in sh.controls}
def cell(n,v): c=sh.c(n); return {'controlId':c['controlId'],'type':c['type'],'value':v,'controlName':c['controlName']}
v=sys.argv[1] if len(sys.argv)>1 else '2026-12-25 18:30:15'
r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':W,'appId':APP,'projectId':'f887b7cc-6832-416c-8e7e-c730aec70a21','receiveControls':[cell('Name','TEST DATES '+v),cell('TEST date old',v[:10]),cell('TEST date new',v[:10]),cell('TEST time old',v),cell('TEST time new',v)]}); d=r.get('data',r); d=d.get('data',d); rid=d.get('rowid'); print('record',rid)
for k in range(12):
    time.sleep(1.5); g=s.api_call('Worksheet','GetRowByID',{'worksheetId':W,'rowId':rid,'getType':1}); g=g.get('data',g); x=g.get('rowData') or g; x=json.loads(x) if isinstance(x,str) else x
    if x.get(i['TEST out']): break
for n in ('TEST date old','TEST date new','TEST time old','TEST time new','TEST joined','TEST func','TEST out'): print(f'{n:14}',json.dumps(x.get(i[n]),ensure_ascii=False))
json.dump(rid,open('../dates/row.json','w'))
