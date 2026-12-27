from q import *
F=fields(MOVES); N={c['controlName']:k for k,c in F.items() if c['type'] not in (30,)}
SOL=[k for k,c in F.items() if c['controlName']=='Sales Order Line' and c['type']==29][0]; TR='6ac327555e337edf2bf1bf5c'
print('SOL',SOL,'TR',TR,'Demand',N.get('Demand'),'Status',N.get('Status'))
T=fields(TRANS); SO=[k for k,c in T.items() if c['controlName']=='Sales Order'][0]
tr=rows(TRANS,[rel(SO,'73b98f73-080e-49d1-bc89-6ca7140c4904')]); print('transfers',[(t['rowid'][:8],t['ctime']) for t in tr])
m=sum((rows(MOVES,[rel(TR,t['rowid'])]) for t in tr),[]); m.sort(key=lambda r:r['ctime']); print('moves',len(m), m[0]['ctime'], m[-1]['ctime'])
from collections import defaultdict
by=defaultdict(list)
for r in m: by[(ids(r.get(SOL)) or ['?'])[0]].append(r)
dup=[k for k,v in by.items() if len(v)>1]; print('lines',len(by),'double',[k[:8] for k in dup])
import datetime as dt
t=[dt.datetime.fromisoformat(r['ctime']) for r in m]; d=[(b-a).seconds for a,b in zip(t,t[1:])]; print('gaps',d)
for k in dup:
    for r in by[k]:
        L=logs(MOVES,r['rowid']); a=L[-1] if L else {}
        print(k[:8],r['rowid'][:8],r['ctime'],'demand',r.get(N['Demand']),'|',r.get('caid') and (r['caid'] if isinstance(r['caid'],str) else r['caid'])[:60], json.dumps({x:a.get(x) for x in a if x not in('child',)},ensure_ascii=False)[:700])
