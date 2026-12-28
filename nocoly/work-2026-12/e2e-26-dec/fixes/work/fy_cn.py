"""credit notes with "Make a new draft to correct" on own posted invoices (a fresh customer each), all pressed at the same time.   fy_cn.py <label> <n>"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b13 import *
label,n=A[0],int(A[1])
def inv(k):
    d=make('inv',f'{label}{k}',k); time.sleep(7); press(INV,'Confirm',d); t=time.time()
    while time.time()-t<80 and not right(look(d)): time.sleep(3)
    return d
def cn(q):
    k,d=q; upd(INV,d,{'Make a new draft to correct':'1'}); time.sleep(1); press(INV,'Credit Note',d); t=time.time(); c=None; new=None; ok=None
    while time.time()-t<150:
        L=linked(INV,'Reversal of',d); c=L[0]['rowid'] if L else None
        if c:
            r=look(c); o=look(d)
            if right(r) and o['pay']=='Reversed': ok=time.time()-t; break
        time.sleep(3)
    time.sleep(12); R=look(c) if c else {}; o=look(d); new=[x for x in rows(INV,[{'controlId':ct(INV,'Customer / Vendor')['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[cust(f'{label}{k}')]}],10) if x['rowid'] not in(d,c)]
    return k,ok,{x:R.get(x) for x in('number','status','items','debit','total','why')},(o['number'],o['pay'],o['due']),[(val(INV,'Status',x),val(INV,'Total',x),val(INV,'Type',x)) for x in new],c
with cf.ThreadPoolExecutor(n) as ex: D=list(ex.map(inv,range(1,n+1)))
say(hms(),'invoices',[look(d)['status'] for d in D])
with cf.ThreadPoolExecutor(n) as ex: R=list(ex.map(cn,enumerate(D,1)))
for r in R: say('RIGHT' if r[1] else 'WRONG',f'credit note {r[0]}',f'right after {r[1]:.0f} s' if r[1] else '',r[2],'invoice',r[3],'new draft',r[4],r[5] if not r[1] else '')
