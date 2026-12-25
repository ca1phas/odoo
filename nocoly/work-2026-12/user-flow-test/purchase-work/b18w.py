from b18v import *
co=json.load(open('purchase-work/b18.co.json')); want,O=json.load(open('purchase-work/b18.want.json'))
v=P.c('Vendor')['controlId']; st=P.c('Status')['controlId']; T=collections.defaultdict(lambda:[0,0]); nm={}
for o,(q,t) in want.items():
    r=O[o]
    if '0a9b5b45' not in str(r.get(st)): continue
    k=sid(r[v]); T[k][0]+=q; T[k][1]+=t; nm[k]=json.loads(r[v])[0]['name']
with cf.ThreadPoolExecutor(8) as ex: D=dict(zip(T,ex.map(lambda k:det(C.id,k),T)))
bad=0
for k,(q,t) in T.items():
    r=D[k]; e=str(int(t*100/q+.5))+'%'; got=(n(r.get(co['Received Lines Ordered (Service)'])),n(r.get(co['Received on Time (Service)'])),r.get(co['On-time Rate']))
    ok=abs(got[0]-q)<.01 and abs(got[1]-t)<.01 and got[2]==e; bad+=not ok
    if not ok or len(T)<25: print('ok ' if ok else 'BAD',nm[k],q,t,e,got)
print(len(T),'vendors, wrong',bad)
