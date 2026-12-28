"""E2E-WMS-B16: when has a new detailed line its Date?   fy_todo.py <in|out> [how many]   own transfers of the finished round's mug, own places"""
from fy_lib import *
TR='6ac303825e337edf2bf1b7b4'; MV='6ac3228d6f62fbbb4fe6e613'; SML='6ac323960e590eb436fe2dd9'; J=json.load(open(f'{FIX}/work/fy/box.json')); MUG='ac6f3d79-ec8d-4e04-a31d-032bcdb393d2'
smp=one(TR,'afe4564a-a154-4fae-b352-cb5676ad72a6'); smv=one(MV,linked(MV,'Transfer','afe4564a-a154-4fae-b352-cb5676ad72a6')[0]['rowid']); VEND=sids(TR,'Source Location',smp)[0]; OTIN=sids(TR,'Operation Type',smp)[0]; UNIT=sids(MV,'Unit',smv)[0]
def optype(word):
    OT=ct(TR,'Operation Type')['dataSource']; t=[c for c in ctr(OT) if c.get('attribute')==1][0]; a=one(OT,OTIN); base=str(a.get(t['controlId']))
    for x in rows(OT,[],300):
        n=str(x.get(t['controlId']))
        if n==base.replace('Receipts',word): return x['rowid'],n
def go(kind,k):
    if kind=='in': ot,src,dst=OTIN,VEND,J['p1']
    else: ot=optype('Delivery Orders')[0]; src=J['p2']; dst=CUST
    t=add(TR,{'Operation Type':ot,'Source Location':src,'Destination Location':dst,'Scheduled Date':f'{now():%Y-%m-%d %H:%M:%S}','Source Document':f'TEST 28DEC FY todo {kind} {k}'}); m=add(MV,{'Transfer':t,'Product':MUG,'Demand':'5' if kind=='in' else '2','Unit':UNIT,'Source Location':src,'Destination Location':dst,'Operation Type':ot}); time.sleep(9)
    press(TR,'Mark as To Do',t); t0=time.time(); seen=None; dated=None
    while time.time()-t0<100:
        L=linked(SML,'Transfer',t) or linked(SML,'Stock Move',m)
        if L:
            if seen is None: seen=time.time()-t0; first=val(SML,'Date',L[0])
            if val(SML,'Date',L[0]): dated=time.time()-t0; break
        time.sleep(.4)
    L=linked(SML,'Transfer',t) or linked(SML,'Stock Move',m); return kind,val(TR,'Reference',one(TR,t)),f'line seen after {seen and round(seen,1)} s, Date then {first if seen else None!r}, Date there after {dated and round(dated,1)} s',[(val(SML,'Quantity',x),val(SML,'Date',x),x['rowid']) for x in L],t
CUST=None
if __name__=='__main__':
    kind=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 1
    if kind=='out':
        LO=ct(TR,'Source Location')['dataSource']; tt=[c for c in ctr(LO) if c.get('attribute')==1][0]; CUST=[x['rowid'] for x in rows(LO,[{'controlId':tt['controlId'],'dataType':2,'spliceType':1,'filterType':1,'values':['Customers'],'value':'Customers'}],20) if str(x.get(tt['controlId']))=='Partners/Customers'][0]; print(optype('Delivery Orders'))
    with cf.ThreadPoolExecutor(n) as ex:
        for r in ex.map(lambda k: go(kind,k),range(1,n+1)): print(*r)
