import sys,json,collections,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def allrows(sh,kw=''):
    out=[]
    for p in range(1,30):
        q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':sh.id,'appId':APP,'viewId':sh.id,'pageIndex':p,'pageSize':200,'searchType':1,'status':1,'getType':7,'sortControls':[],'filterControls':[],'keyWords':kw}); d=q.get('data',q); l=(d.get('data') if isinstance(d,dict) else d) or []; out+=l
        if len(l)<200: break
    return out
def val(sh,y,name):
    c=sh.c(name); v=y.get(c['controlId']); op={q['key']:q['value'] for q in c.get('options') or []}
    if op and str(v).startswith('['): return ','.join(op.get(k,k) for k in json.loads(v))
    if c['type'] in(29,) and str(v).startswith('['): return ','.join(str(k.get('name')) for k in json.loads(v))
    if c['type']==26 and str(v).startswith('['): return ','.join(str(k.get('fullname')) for k in json.loads(v))
    return v
if __name__=='__main__':
    R=Sheet('Reordering Rules','WMS-24','wms'); L=allrows(R); print(len(L),'rules; fields',[c['controlName'] for c in R.controls if c['type'] not in(22,52)][:26])
    rows=[(val(R,x,'Name'),val(R,x,'Product'),val(R,x,'Location'),val(R,x,'Trigger'),x.get(R.c('Active')['controlId']),val(R,x,'Route') if any(c['controlName']=='Route' for c in R.controls) else '',x.get('ctime'),x['rowid']) for x in L]
    auto=[r for r in rows if str(r[4])=='1' and 'uto' in str(r[3])]; print('active and automatic:',len(auto))
    for r in auto: print('  ',r)
    print('named:',[r for r in rows if r[0] in('REO/00121','REO/00122','REO/00128')])
