import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from f17 import *
JI=next(c['dataSource'] for c in ctr(INV) if c['controlName']=='Items'); S=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/2/state/E2E-FIN-17.json'))
R=S.get('runs',{}); print({k:{q:v.get(q) for q in ('inv','cn')} for k,v in R.items()})
for k,v in R.items():
    if not v.get('cn'): continue
    print(k,show(INV,v['cn'],['Number','Status','Untaxed Amount','Tax','Total','Amount Due','# Lines','ctime','utime']))
    for x in rel(INV,v['cn'],'Lines') or []:
        print('   line',{n:x.get(cid(LINES,n)) for n in ('Label','Quantity','Unit Price','Subtotal','Tax rate','Total')},x.get('ctime'),x.get('utime'))
    for x in rel(INV,v['cn'],'Items') or []:
        c={c['controlName']:c for c in reversed(ctr(JI))}; print('   item',{n:val(c[n],x.get(c[n]['controlId'])) for n in ('Account','Debit','Credit')},x.get('ctime'))
