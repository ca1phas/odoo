"""python3 laneA/svc_see.py <repair row id>   what stands on the repair, its parts and their moves"""
from rows import *
P=Sheet('Repair Parts'); M=Sheet('Stock Moves'); R=Sheet('Repair Orders'); MST='6ac322a60e590eb436fe2d95'
so=opts(M,MST); ro=opts(R,'Status')
def see(i):
    x=row(R.id,i); g=lambda sh,r,n:r.get(sh.c(n)['controlId'])
    print(now().strftime('%T'),g(R,x,'Repair Reference'),'|',opt(ro,g(R,x,'Status')),'| transfer',[n for _,n in rel(g(R,x,'Parts Transfer'))],'|',{c['controlName']:x.get(c['controlId']) for c in R.controls if 'vailab' in c['controlName'] or 'Level' in c['controlName']})
    r=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':R.id,'rowId':i,'controlId':R.c('Parts')['controlId'],'pageIndex':1,'pageSize':50,'getWorksheet':False}); d=r.get('data',r)
    l=d.get('data') if isinstance(d,dict) else d
    for p in l or []:
        mv=rel(g(P,p,'Stock Move')); m=row(M.id,mv[0][0]) if mv and mv[0][0] else {}
        pp=row(P.id,p['rowid'])
        print('   ',rel(g(P,p,'Product'))[0][1],'x',g(P,p,'Demand'),'| move now',opt(so,m.get(MST)),'qty',m.get('6ac322a60e590eb436fe2d93'),'res',m.get('6ac322a60e590eb436fe2d94'),'| live',opt(so,g(P,pp,'Stock Move Status')),'| kept',opt(so,g(P,pp,'Move Status Kept (Service)')),'/',opt(ro,g(P,pp,'Repair Status Kept (Service)')),'| AVAILABILITY',repr(g(P,pp,'Availability')),g(P,pp,'Availability Level (Service)'))
if __name__=='__main__': see(sys.argv[1])
