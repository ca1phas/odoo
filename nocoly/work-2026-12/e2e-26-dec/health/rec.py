#!/usr/bin/env python3
"""One record, only the fields named (read only).  rec.py "<Worksheet>" <record id> "Field;Field"   |  rec.py "<Worksheet>" --find "words" "Field;Field" """
import sys,json,glob
from hap_cli.core.session import Session
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; WSD=f'{R}/health/ws/*.json'; s=Session.load('nocoly'); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
WSF={}
for p in glob.glob(WSD):
    i=json.load(open(p))['info']; WSF[i['name']]=(i['worksheetId'],i['template']['controls'])
def val(c,v):
    if v in (None,'','[]'): return ''
    if c['type'] in (9,10,11):
        o={x['key']:x['value'] for x in c.get('options') or []}
        try: return ','.join(o.get(k,k) for k in json.loads(v))
        except Exception: return str(v)
    if c['type']==29:
        try: return ','.join((x.get('name') or x.get('sid','')) for x in json.loads(v))[:120]
        except Exception: return str(v)[:80]
    if c['type']==26:
        try: return ','.join(x.get('fullname','') for x in json.loads(v))
        except Exception: return str(v)[:60]
    return str(v)[:200]
def row(ws,rid):
    w,cs=WSF[ws]; d=s.api_call('Worksheet','GetRowByID',{'worksheetId':w,'rowId':rid,'getType':1,'appId':APP}); d=d.get('data',d) if isinstance(d,dict) else d
    r=d.get('rowData') or d.get('receiveControls') or d; 
    if isinstance(r,str): r=json.loads(r)
    if isinstance(r,list): r={c['controlId']:c.get('value') for c in r}
    return {c['controlName']:val(c,r.get(c['controlId'])) for c in cs}
def find(ws,kw,n=20):
    w,cs=WSF[ws]; d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':w,'viewId':w,'pageIndex':1,'pageSize':n,'keyWords':kw,'searchType':1,'filterControls':[],'fastFilters':[],'sortControls':[],'status':1,'notGetTotal':True,'appId':APP}); d=d.get('data',d) if isinstance(d,dict) else d
    return [(r.get('rowid'),{c['controlName']:val(c,r.get(c['controlId'])) for c in cs}) for r in (d if isinstance(d,list) else [])]
if __name__=='__main__':
    a=sys.argv[1:]
    if a[1]=='--find':
        for rid,r in find(a[0],a[2]): print(rid,{k:r.get(k) for k in a[3].split(';')})
    else: r=row(a[0],a[1]); print({k:r.get(k) for k in a[2].split(';')} if len(a)>2 else {k:v for k,v in r.items() if v})
