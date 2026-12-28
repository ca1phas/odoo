from lib import *
for ws,n in ((ORDERS,'Orders'),(TRANS,'Transfers'),(MOVES,'Stock Moves'),(LINES,'Order Lines')):
    f=F(ws); t=next(c for c in f.values() if c.get('attribute')==1); print(n,len(f),'title',t['controlName'],t['controlId'],'| names:',', '.join(c['controlName'] for c in f.values() if c['type'] in (29,34,37,30) )[:900])
