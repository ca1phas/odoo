import sys, re, collections, concurrent.futures as cf
from q import *
SOL='6ac327555e337edf2bf1bf70'; TR='6ac327555e337edf2bf1bf5c'; DEM='6ac322a60e590eb436fe2d92'; ST='6ac322a60e590eb436fe2d95'; T_SO='6ac313b75e337edf2bf1ba17'
STN={'39ae9791':'Draft','ff0416ef':'Waiting','970f8058':'Done'}
def order_moves(order):
    tr=rows(TRANS,[rel(T_SO,order)]); m=[]
    for t in tr: m+=[dict(r,_t=t['rowid']) for r in rows(MOVES,[rel(TR,t['rowid'])])]
    return tr,sorted(m,key=lambda r:r['ctime'])
def maker(r):
    for p in range(1,8):
        d=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':MOVES,'rowId':r['rowid'],'pageIndex':p,'pageSize':50,'objectType':2}); d=d.get('data',d); L=d.get('logs') or []
        for l in L:
            for x in [l]+[c for c in (l.get('child') or [])]:
                o=x.get('operatContent') or {}
                if o.get('type')==1: return re.sub('<[^>]*>','',(x.get('opeartorInfo') or l.get('opeartorInfo') or {}).get('fullname') or '?'),o.get('createTime')
        if len(L)<50: break
    return '?',''
if __name__=='__main__':
    order=sys.argv[1]; tr,m=order_moves(order)
    ln=sorted(rows(LINES,[rel('6ab0c820e43d174ab37535b1' if 0 else [k for k,c in fields(LINES).items() if c['controlName']=='Orders' and c['type']==29][0],order)]),key=lambda r:r['ctime']); pos={r['rowid']:i+1 for i,r in enumerate(ln)}
    with cf.ThreadPoolExecutor(8) as ex: who=list(ex.map(maker,m))
    print('lines',len(ln),'transfers',len(tr),'moves',len(m), collections.Counter(w[0] for w in who))
    S={}
    print(' '.join(f"{r['ctime'][11:]}{'F' if 'reaches its delivery' in w[0] else 'M' if 'Sales line to Stock Move' in w[0] else '?'}{pos.get((ids(r.get(SOL)) or ['?'])[0],'?')}" for r,w in zip(m,who)))
