"""Read-only: for sales orders, how long after Confirm the delivery was made, complete and reserved.
   times.py "<created since>" [min lines] [order number,…]   prints: order | lines | confirm | delivery | first..last operation | Ready | seconds"""
from lib import *
O_ST=fid(ORDERS,'Status'); O_NO='6ab0a141805aef703286cf7f'; O_DEL=next(k for k,c in F(ORDERS).items() if c['controlName']=='Deliveries' and c['type'] in (29,34)); O_L=fid(ORDERS,'Order Lines',34)
T_ST=fid(TRANS,'Status',11); T_REF='6ac313b75e337edf2bf1ba04'; M_TR='6ac327555e337edf2bf1bf5c'; T_SO='6ac313b75e337edf2bf1ba17'
def logval(l,cid):
    """[(time, old, new)] of a field in a record's log, oldest first"""
    o=[]
    for g in l:
        g=g.get('operatContent') or g
        for e in g.get('logData') or []:
            if e.get('id')==cid: o.append((g.get('createTime') or '', e.get('oldText') or e.get('oldValue'), e.get('newText') or e.get('newValue')))
    return sorted(o)
def alllogs(ws,rid,cid,stop,pages=15):
    o=[]
    for p in range(1,pages+1):
        d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws,'rowId':rid,'pageIndex':p,'pageSize':100,'objectType':2}); d=d.get('data',d); l=d.get('logs') or []; o+=l
        v=logval(o,cid)
        if len(l)<100 or any(stop in str(x[2]) for x in v): break
    return o
def order(r):
    n=r.get(O_L)
    lg=logval(alllogs(ORDERS,r['rowid'],O_ST,'Sales Order'),O_ST); conf=next((t for t,a,b in lg if 'Sales Order' in str(b)),None)
    out=[]
    for t in sorted(rows(TRANS,[rel(T_SO,r['rowid'])],50),key=lambda x:x['ctime']):
        d=t['rowid']; m=sorted(x['ctime'] for x in rows(MOVES,[rel(M_TR,d)],200)); tl=logval(alllogs(TRANS,d,T_ST,'Ready'),T_ST); rd=[x[0] for x in tl if 'Ready' in str(x[2])]
        out.append((t.get(T_REF),t['ctime'],m,rd[-1] if rd else None,tl))
    return r,n,conf,out
if __name__=='__main__':
    since=sys.argv[1]; mn=int(sys.argv[2]) if len(sys.argv)>2 else 1; only=sys.argv[3].split(',') if len(sys.argv)>3 else None
    d=[]; p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ORDERS,'viewId':ORDERS,'appId':APP,'pageIndex':p,'pageSize':200,'status':1,'filterControls':[],'sortControls':[{'controlId':'ctime','isAsc':False,'datatype':16}],'notGetTotal':True}); r=r.get('data',r); r=r if isinstance(r,list) else r.get('data')
        d+=r; p+=1
        if len(r)<200 or r[-1]['ctime']<since: break
    d=[x for x in d if x['ctime']>=since and (not only or x.get(O_NO) in only) and str(x.get(O_DEL) or '0') not in ('0','[]','')]
    if not d: print('none'); sys.exit()
    with cf.ThreadPoolExecutor(8) as ex: res=list(ex.map(order,d))
    for r,n,c,o in sorted(res,key=lambda t:(t[0]['ctime'])):
        for ref,ct,m,rd,tl in o[:1]:
            if len(m)<mn: continue
            z=lambda t: int((P(t)-P(c)).total_seconds()) if t and c else None
            print(f"{r[O_NO]} {r['ctime'][5:16]} ops {len(m)} | confirm {str(c)[11:19]} | delivery +{z(ct)} | operations +{z(m[0]) if m else None}..+{z(m[-1]) if m else None} | Ready +{z(rd)} | {ref}")
