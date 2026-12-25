from fixlib import *
from wms_rows import rows,rel
import pickle,sys
W,V='6b2529c9bb0a1fd6d9bf7683','6b2a8f8860452c88e555aa83'; Q='6b2df8bbbb0a1fd6d9c6bf3f'; T='6b2529d04c38d63d3e7c8ffa'
def snap(): return {r['rowid']:(r.get(W),r.get(V),r.get('6ac322a60e590eb436fe2d92'),r.get('ctime'),(rel(r.get('6ac327555e337edf2bf1bf66')) or [('','')])[0][1],(rel(r.get('6ac327555e337edf2bf1bf62')) or [('','')])[0][1]) for r in rows('Stock Moves')}, {r['rowid']:r.get(T) for r in rows('Transfer')}
if sys.argv[1]=='go':
    a=snap(); pickle.dump(a,open('wms3_b3.pkl','wb')); w=Sheet('Stock Moves','WMS-B3','wms3')
    w.change({W:{'dataSource':f'$6b2529c7bb0a1fd6d9bf7681$*${Q}$'},V:{'dataSource':f'$6b2a8f87bb0a1fd6d9c22092$*${Q}$'}},"weight and volume count the demand in the product's own unit")
    time.sleep(25)
a=pickle.load(open('wms3_b3.pkl','rb')); b=snap()
f=lambda x: round(float(x or 0),4)
for i,n in ((0,'moves'),(1,'transfers')):
    ch=[k for k in a[i] if k in b[i] and (f(a[i][k][0])!=f(b[i][k][0]) or f(a[i][k][1])!=f(b[i][k][1]) if i==0 else f(a[i][k])!=f(b[i][k]))]
    print(n,len(a[i]),'changed',len(ch),'gone empty',sum(1 for k in ch if not (b[i][k][0] if i==0 else b[i][k])))
    for k in ch[:14]: print('  ',k[:8],a[i][k][:6] if i==0 else a[i][k],'->',b[i][k][:2] if i==0 else b[i][k])
