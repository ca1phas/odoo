"""read-only: python3 fixes/work/salesr_rel.py '<line worksheet>' '<relation field on it>' <document id> 'Field,Field'   [log words]   the lines of a document as stored; with words: their log lines that hold one of them"""
import sys, subprocess; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
ws,rel,doc,fields=sys.argv[1:5]; words=[x.lower() for x in sys.argv[5:]]; sh=Sheet(ws); W=sh.id
def pick(n):
    l=[c for c in sh.controls if c['controlId']==n or c['controlName']==n]; l=sorted(l,key=lambda c:(c['type']!=29,c['type']==51)); return l[0]
R=pick(rel) if rel else None
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'viewId':W,'appId':APP,'searchType':1,'status':1,'pageSize':50,'pageIndex':1,'keyWords':'','filterControls':[{'controlId':R['controlId'],'dataType':29,'spliceType':1,'filterType':24,'values':[doc]}],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':True}]}); r=r.get('data',r); r=r if isinstance(r,list) else r.get('data') or []
def nm(v,c):
    if str(v).startswith('[') and c['type'] in (29,26,34):
        try: return ','.join(str(x.get('name') or x.get('fullname') or '')[:24] for x in json.loads(v))
        except Exception: return str(v)[:30]
    if c['type'] in (9,10,11):
        try: return ','.join(next((o['value'] for o in c.get('options') or [] if o['key']==k),k) for k in json.loads(v)) if v else ''
        except Exception: return str(v)
    return str(v if v is not None else '')[:60]
for x in r:
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':W,'rowId':x['rowid'],'getType':1,'appId':APP}); d=d.get('data',d); v=json.loads(d['rowData']) if isinstance(d.get('rowData'),str) else d
    print(x['rowid'][:8],'|',' | '.join(f"{f}={nm(v.get(pick(f)['controlId'],x.get(pick(f)['controlId'])),pick(f))}" for f in fields.split(',')))
    if words:
        o=subprocess.run(['python3',f'{UAT}/fixes/work/salesr_log.py',W,x['rowid'],'40'],capture_output=True,text=True).stdout
        for l in o.split('\n'):
            if any(w in l.lower() for w in words): print('      ',l[:300])
