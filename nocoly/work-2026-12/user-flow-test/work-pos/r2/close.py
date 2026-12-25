import sys; sys.path.insert(0,'.')
from fixlib import *
def find(ws,kw):
    i=ws_id(ws); r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':i,'viewId':i,'pageSize':20,'pageIndex':1,'keyWords':kw}); d=r.get('data',r); return (d if isinstance(d,list) else d.get('data',d)), Sheet(ws)
for ws in('Sessions','Invoices','Payments','Journal Entries'):
    try: d,w=find(ws,'POS/2026/00116')
    except Exception as e: print(ws,'ERR',str(e)[:100]); continue
    for o in d:
        out=[]
        for c in w.controls:
            v=o.get(c['controlId'])
            if v and v!='[]' and c['type'] in(2,6,8,11,31,37,33) and not c['controlName'].endswith('(Service)') and re.search('Status|Session|Number|Total|Amount|Differ|Expected|Counted|Type|Direction|Reference|Message',c['controlName']):
                if c['type']==11: v={x['key']:x['value'] for x in c['options']}.get((json.loads(v) or [''])[0],v)
                out.append(f"{c['controlName']}={str(v)[:50]}")
        print(ws,o['rowid'][:8],' | '.join(out)[:900])
