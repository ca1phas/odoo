"""when does the project of a new order show what it has still to invoice?  waits for the newest order of a project with the words given"""
from projectr_lib import *
flow,run0=sys.argv[1],int(sys.argv[2]); t0=time.time(); o=None
out=lambda *a: open('fixes/work/projectr_poll.txt','a').write(f"{now():%H:%M:%S} "+' '.join(map(str,a))+'\n')
while time.time()-t0<1500 and not o:
    d=json.load(open(f'state/{flow}.json')); 
    if d['run']>run0: q=d['runs'][str(d['run'])]; o=q.get('o') or q.get('order')
    time.sleep(3)
out('order',o); st=''; pr=None
while time.time()-t0<1500:
    g=get('Orders',o,['Number','Status','Project','Amount to Invoice (MYR)'])
    if g!=st: out(g); st=g
    if g['Project']:
        w=Sheet('Orders'); d=s.api_call('Worksheet','GetRowByID',{'worksheetId':w.id,'rowId':o,'getType':1,'appId':APP}); d=d.get('data',d); v={c['controlId']:c.get('value') for c in d.get('receiveControls',[])}; pr=rel(v['6b2b0dc13c113f17705fb42d'])[0][0]; break
    time.sleep(3)
last=None; t1=time.time()
while time.time()-t1<260:
    g=get('Projects',pr,['Still to Invoice','Time Spent'])
    if g!=last: out('project',pr,g); last=g
    time.sleep(4)
out('end')
