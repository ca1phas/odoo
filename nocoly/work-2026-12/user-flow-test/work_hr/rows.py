import sys; sys.path.insert(0,'.')
from fixlib import *
def rows(ws, **k):
    out=[];p=1
    while 1:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(ws),'viewId':ws_id(ws),'pageIndex':p,'pageSize':200,'status':1,'appId':APP,**k}); d=r.get('data',r) if isinstance(r,dict) else r; d=(d.get('data') or []) if isinstance(d,dict) else (d or [])
        out+=d
        if len(d)<200: return out
        p+=1
