from wms_rows import *
import collections
def rowsst(ws,st):
    out=[];i=1
    while True:
        d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':IDS[ws],'viewId':IDS[ws],'appId':APP,'searchType':1,'status':st,'pageSize':1000,'pageIndex':i,'filterControls':[],'sortControls':[]}); r=d.get('data') or []; out+=r
        if len(r)<1000: return out
        i+=1
for st in (1,9):
    R=rowsst('Lots & Serial Numbers',st); g=collections.defaultdict(list)
    for r in R:
        p=rel(r.get('6ac327550e590eb436fe2f76')); g[(p[0][0] if p else '', (r.get('6ac322ae6f62fbbb4fe6e61f') or ''))].append((r['rowid'][:8],r.get('ctime'),p[0][1] if p else '',(r.get('caid') or '')[:60]))
    print('lots status',st,len(R),'doubles',{k:v for k,v in g.items() if len(v)>1})
    if st==1: L1=set(g)
    else: print('bin keys also live',[k for k in g if k in L1])
    R=rowsst('Storage Capacity Lines',st); g=collections.defaultdict(list)
    for r in R:
        p=rel(r.get('6ac3276c5e337edf2bf1c006')); t=rel(r.get('6ac3276c5e337edf2bf1c004')); c=rel(r.get('6ac3276c5e337edf2bf1c00a'))
        g[(c[0][1] if c else '', (p or t or [('','')])[0][1], 'P' if p else 'T')].append((r['rowid'][:8],r.get('ctime'),r.get('6ac32486896787ba36304a48'),r.get('6b2a311160452c88e55515d0')))
    print('cap status',st,len(R)); [print('  ',k,v) for k,v in g.items() if len(v)>1]
