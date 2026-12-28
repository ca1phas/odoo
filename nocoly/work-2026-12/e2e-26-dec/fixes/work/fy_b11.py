"""E2E-FIN-B11 on own TEST invoices.   fy_b11.py <label> <case,case,…> [seconds to watch]
   case r9   : Reset to Draft, 9 s, Cancel        -> entry gone, invoice open again: after how many seconds
   case f9   : Mark as Sent, Reject, Reset to Draft, 9 s, Cancel (the way of the finding)
   case u20-15-4: Reset to Draft, 20 s, Cancel, 15 s, Reset to Draft, 4 s, Confirm -> entry posted, invoice paid again"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b12 import *; from fy_inv import take
def state(p,i):
    x=one(PAY,p); es=linked(INV,'Payment',p); e=es[0] if es else None; v=one(INV,i)
    return dict(pay=val(PAY,'Status',x),number=val(PAY,'Number',x),names=val(PAY,'Invoices',x),entry=(val(INV,'Status',e) if e else 'none'),enumber=(val(INV,'Number',e) if e else ''),entries=len(es),inv=val(INV,'Payment Status',v),due=val(INV,'Amount Due',v))
def paid(k,i,label):
    v=one(INV,i); amt=val(INV,'Amount Due',v)
    p=add(PAY,{'Status':'Draft','Payment Type':'Receive','Partner Type':'Customer','Customer/Vendor':CU,'Journal':JR,'Payment Method':ME_,'Date':f'{now():%Y-%m-%d}','Amount':amt,'Memo':f'TEST 28DEC FY {label} {k}','Invoices':i}); time.sleep(14); press(PAY,'Confirm',p); t0=time.time()
    while time.time()-t0<90:
        s_=state(p,i)
        if s_['pay']=='Paid' and s_['entry']=='Posted' and s_['inv']=='Paid': break
        time.sleep(2)
    time.sleep(12); return p,state(p,i)
WANT={'Cancel':('Draft',),'Confirm':('Draft',),'Reset to Draft':('Paid','Canceled','Rejected'),'Mark as Sent':('Paid',),'Reject':('Paid',)}
def pw(name,p):
    # as a person: the button is there only when the status is right
    t=time.time()
    while time.time()-t<40 and val(PAY,'Status',one(PAY,p)) not in WANT[name]: time.sleep(.5)
    press(PAY,name,p)
def run(q):
    try: return run_(q)
    except Exception as e: return q[0],q[1],'?',q[2],False,'SCRIPT '+repr(e)[:200]
def run_(q):
    k,case,i,label,T=q; out=[]; p,b=paid(k,i,label); say(f'{k} {case}',hms(),'paid:',p,b['number'],b['entry'],b['inv'],b['due'])
    if b['inv']!='Paid': return k,case,p,i,False,'could not be paid: '+str(b)
    if case[0] in 'rf':
        g=float(case[1:])
        if case[0]=='f':
            for n in ('Mark as Sent','Reject'): pw(n,p); time.sleep(6)
        pw('Reset to Draft',p); time.sleep(g); pw('Cancel',p); t0=time.time(); tc=hms(); gone=openp=None
        while time.time()-t0<T:
            v=state(p,i); d=time.time()-t0
            if gone is None and v['entry'] in('none','Cancelled'): gone=d
            if openp is None and float(v['due'] or 0)==float(b['due'] or 0)+108.0 and v['inv']=='Not Paid': openp=d
            if gone is not None and openp is not None: break
            time.sleep(1.2)
        return k,case,p,i,(openp is not None and openp<30 and gone<30),f"Cancel {tc}: entry gone after {gone and round(gone)} s, invoice open after {openp and round(openp)} s; now {state(p,i)}"
    a,b_,c=[float(z) for z in case[1:].split('-')]
    pw('Reset to Draft',p); time.sleep(a); pw('Cancel',p); time.sleep(b_); pw('Reset to Draft',p); time.sleep(c); pw('Confirm',p); t0=time.time(); tc=hms(); ok=None
    while time.time()-t0<T:
        v=state(p,i)
        if v['pay']=='Paid' and v['entry']=='Posted' and v['inv']=='Paid': ok=time.time()-t0; break
        time.sleep(3)
    return k,case,p,i,ok is not None and ok<40,f"Confirm {tc}: entry and invoice right after {ok and round(ok)} s; now {state(p,i)}"
if __name__=='__main__':
    label,cases=A[0],A[1].split(','); T=int(A[2]) if len(A)>2 else 150; I=take(len(cases))
    with cf.ThreadPoolExecutor(len(cases)) as ex: R=list(ex.map(run,[(k,c,i,label,T) for k,(c,i) in enumerate(zip(cases,I),1)]))
    for r in R:
        say('RIGHT' if r[4] else 'WRONG',*r[:4],r[5])
        with open(f'{FIX}/work/fy/b11.jsonl','a') as h: h.write(json.dumps(dict(at=stamp(),label=label,k=r[0],case=r[1],p=r[2],i=r[3],ok=r[4],what=r[5]))+'\n')
