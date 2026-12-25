from fixlib import *
import collections
def rows(ws,status=1):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'pageSize':200,'pageIndex':p,'status':status,'filterControls':[],'searchType':1,'getType':1}); d=r.get('data') or []; out+=d
        if len(d)<200: return out
        p+=1
def rel(v):
    try: return ','.join(x['sid'] for x in json.loads(v or '[]'))
    except Exception: return str(v)
if __name__=='__main__':
    L='6ac3227691143e1169ecc09f'; N='6ac322ae6f62fbbb4fe6e61f'; P='6ac327550e590eb436fe2f76'
    k=collections.defaultdict(list)
    for st in (1,9):
        rs=rows(L,st); print('status',st,len(rs))
        for r in rs: k[(r.get(N),rel(r.get(P)))].append((st,r['rowid'],r.get('ctime'),r.get('6ac322ae6f62fbbb4fe6e623'), (json.loads(r.get(P) or '[]') or [{}])[0].get('name')))
    for a,b in k.items():
        if len(b)>1 or not a[0] or not a[1]: print(a,b)
