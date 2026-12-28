"""claims whose receipt is paid (anew if needed), then Reset to Draft, <gap> s, Cancel.   fy_exp2.py <claim>:<gap> …"""
import sys; B=sys.argv[1:]; sys.argv=['x','none']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_exp import *
def go(q):
    cid,gap=q.split(':'); log=[]; out=lambda *a: log.append(' '.join(str(z) for z in a)); x=one(EXP,cid); d=receipt(x); P=pays(d); r=one(INV,d); name=claim(x)['Description'][:32]; assert name.startswith('TEST')
    if not [p for p in P if p[1]=='Paid']:
        OLD={'520d34e9':'2afb045b-952e-4da5-a1b1-24db885fe893','39a83d9c':'c0b87ab2-250f-4caf-bba5-16736e25a8cb','ef3d7e1d':None}[cid[:8]]; o=one(PAY,OLD)
        p=add(PAY,{'Status':'Draft','Payment Type':val(PAY,'Payment Type',o),'Partner Type':val(PAY,'Partner Type',o),'Customer/Vendor':sids(PAY,'Customer/Vendor',o),'Journal':sids(PAY,'Journal',o),'Payment Method':sids(PAY,'Payment Method',o),'Date':f'{now():%Y-%m-%d}','Amount':val(INV,'Amount Due',r),'Memo':f'TEST 28DEC FY claim {name[11:]}','Invoices':d}); time.sleep(3); pw('Confirm',p); t=time.time()
        while time.time()-t<150 and claim(one(EXP,cid))['Status']!='Paid': time.sleep(4)
        c,rr=show(cid); out(hms(),'paid anew:',c['Status'],rr['paid'],rr['due'],f'after {time.time()-t:.0f}s'); time.sleep(65 if c['Status']=='Paid' else 1)
    else: p=[z for z in P if z[1]=='Paid'][0][0]
    pw('Reset to Draft',p); time.sleep(float(gap)); pw('Cancel',p); t0=time.time(); out(hms(),'Cancel pressed',gap,'s after Reset to Draft'); last=None
    while time.time()-t0<175:
        c,rr=show(cid); y=one(PAY,p); v=(c['Status'],c.get('Amount Due'),(rr or {}).get('paid'),val(PAY,'Status',y),'names '+val(PAY,'Invoices',y),'entry '+(val(PAY,'Journal Entry',y) or '-'))
        if v!=last: out(' ',hms(),f'+{time.time()-t0:.0f}s',v); last=v
        if v[0]=='Posted' and v[4]=='names 0' and time.time()-t0>10: break
        time.sleep(5)
    return name,p,log
def safe(q):
    try: return go(q)
    except Exception as e: return q,'SCRIPT',[repr(e)[:300]]
with cf.ThreadPoolExecutor(4) as ex:
    for n,p,l in ex.map(safe,B): print(n,p); [print('  ',z) for z in l]; sys.stdout.flush()
