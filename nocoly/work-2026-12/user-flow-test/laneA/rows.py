from fixlib import *
def rows(ws,filt=None,n=20,status=1,keep=None):
    out=[]
    for p in range(1,n+1):
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'appId':APP,'viewId':ws,'pageIndex':p,'pageSize':200,'searchType':1,'status':status,'filterControls':filt or []}); d=r.get('data',r); l=(d.get('data') if isinstance(d,dict) else d) or []
        out+=l
        if len(l)<200: break
    return out
def row(ws,i):
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':i,'getType':1,'appId':APP,'getTemplate':False}); d=d.get('data',d); return json.loads(d['rowData']) if d.get('rowData') else {}
def rel(v):
    try: a=json.loads(v or '[]')
    except ValueError: return [(None,v)]
    return [(x.get('sid'),x.get('name')) for x in a] if isinstance(a,list) else [(None,str(a))]
def opts(sheet,name): return {o['key']:o['value'] for o in sheet.c(name)['options']}
def opt(o,v):
    try: return '/'.join(o.get(k,k[:8]) for k in json.loads(v or '[]'))
    except ValueError: return v
