import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
MO='Manufacturing Orders'; w=ws_id(MO); R=[]; p=1
while True:
    d={'worksheetId':w,'viewId':w,'appId':APP,'pageIndex':p,'pageSize':500,'status':1,'sortControls':[],'notGetTotal':True,'searchType':1,'keyWords':'','filterControls':[]}
    r=s.api_call('Worksheet','GetFilterRows',d); r=r.get('data',r); l=(r.get('data') if isinstance(r,dict) else r) or []; R+=l; p+=1
    if len(l)<500: break
ct=cid(MO,'Components Transfer'); co=cid(MO,'Components'); n=0; hit=[]
for r in R:
    q=named(MO,r); 
    if q.get('State') not in('Confirmed','In Progress','To Close','Done'): continue
    n+=1
    if r.get(ct) in(None,'','[]') and r.get(co) not in(None,'','[]','0',0): hit.append((r['ctime'][5:16],q.get('Reference'),q.get('State'),str(q.get('Product'))[-30:],str(q.get('Source'))[-26:],str(r.get(co))[:6]))
print(len(R),'orders,',n,'confirmed or later,',len(hit),'with components and without a components transfer')
for h in sorted(hit)[-25:]: print(' | '.join(h))
no=[r for r in R if named(MO,r).get('State') in('Confirmed','In Progress','To Close','Done') and r.get(ct) in(None,'','[]')]
print('--- without a components transfer, whatever the list says of Components:',len(no))
K='Manufacturing Components'; k=[x for x in ctrls(K) if x['type']==29 and x.get('dataSource')==w][0]['controlId']; tc=cid(K,'To Consume'); L=[]; p=1
while True:
    d={'worksheetId':ws_id(K),'viewId':ws_id(K),'appId':APP,'pageIndex':p,'pageSize':1000,'status':1,'sortControls':[],'notGetTotal':True,'searchType':1,'keyWords':'','filterControls':[]}
    r=s.api_call('Worksheet','GetFilterRows',d); r=r.get('data',r); l=(r.get('data') if isinstance(r,dict) else r) or []; L+=l; p+=1
    if len(l)<1000: break
import collections; N=collections.Counter()
for r in L:
    try: N[json.loads(r[k])[0]['sid']]+=1 if float(r.get(tc) or 0) else 0
    except Exception: pass
print(len(L),'component lines')
for r in sorted(no,key=lambda r:r['ctime']):
    q=named(MO,r)
    if N[r['rowid']]: print('  HIT',r['ctime'][5:16],q.get('Reference'),q.get('State'),str(q.get('Product'))[-30:],'|',str(q.get('Source'))[-26:],'| lines',N[r['rowid']])
print('=== cancelled orders whose transfer was emptied by the hand-over')
from lg import lines
c=[r for r in R if named(MO,r).get('State')=='Cancelled' and r.get(ct) in(None,'','[]') and N[r['rowid']]]
print(len(c),'cancelled without a transfer, with lines')
for r in sorted(c,key=lambda r:r['ctime'])[-60:]:
    for x in lines(MO,r['rowid'],2):
        for d in x[3]:
            if d[0]=='Components Transfer' and not d[2] and 'Stock follows' in x[2]: print('  ',x[0][5:],named(MO,r).get('Reference'),str(named(MO,r).get('Product'))[-26:],'|',str(named(MO,r).get('Source'))[-20:],'| lines',N[r['rowid']],'|',x[2][-8:])
