"""E2E-FIN-B13: own TEST documents with taxed lines, confirmed <d> seconds after the last line.   fy_b13.py <label> <kind:d,kind:d,…>   kind: inv | bill | batch3 | free (no tax) | big20"""
from fy_lib import *
JI='6b1520bb6833155b66a413d8'; SJ='ee455f5b-ae69-48b1-b769-024148a06abe'; CU=json.load(open(f'{FIX}/work/fy/cust.json'))['id']; P=f'{FIX}/work/fy/b13_ids.json'; J=json.load(open(P)) if os.path.exists(P) else {}
def look(d):
    x=one(INV,d); it=linked(JI,'Journal Entry',d); L=linked(LINES,'Invoice',d)
    return dict(number=val(INV,'Number',x),status=val(INV,'Status',x),items=len(it),debit=round(sum(float(val(JI,'Debit',i) or 0) for i in it),2),credit=round(sum(float(val(JI,'Credit',i) or 0) for i in it),2),total=val(INV,'Total',x),due=val(INV,'Amount Due',x),pay=val(INV,'Payment Status',x),why=val(INV,'Why it was not confirmed',x)[:110],lines=len(L),ids=sum(1 for l in L if val(LINES,'Tax ids',l)))
_N={}
def cust(label):
    if label not in _N: _N[label]=add(CON,{'Name':f'TEST 28DEC FY Kunde {label}'}); time.sleep(4)
    return _N[label]
def make(kind,label,k):
    bill=kind.startswith('bill'); n=int(''.join(c for c in kind if c.isdigit()) or 1) if kind.startswith('big') else 2
    v={'Customer / Vendor':cust(label),'Journal':J['pj'] if bill else SJ,'Type':'Vendor Bill' if bill else 'Customer Invoice','Status':'Draft','Customer Reference':f'TEST 28DEC FY {label} {kind} {k}'}
    if bill: v['Invoice Date']=f'{now():%Y-%m-%d}'
    d=add(INV,v); tax=None if kind.startswith('free') else (J['ptax'] if bill else J['stax'])
    def ln(i):
        l={'Invoice':d,'Label':f'TEST 28DEC FY {label} {k}.{i}','Quantity':'1','Unit Price':'100','Display Type':'Product','Sequence':str(i)}
        if tax: l['Taxes']=tax
        l['Account']=J['pacc'] if bill else J['sacc']
        add(LINES,l)
    with cf.ThreadPoolExecutor(8) as ex: list(ex.map(ln,range(1,n+1)))
    return d
def right(r): return r['status']=='Posted' and r['items']>=2 and r['debit']==r['credit']==round(float(r['total']),2) and r['number'] not in('','Draft') and not r['why']
if __name__=='__main__':
    label=sys.argv[1]; secs=int(sys.argv[3]) if len(sys.argv)>3 else 45
    def go(q):
        k,(kind,d)=q
        try:
            if kind.startswith('batch'):
                ds=[make('inv',label,f'{k}{c}') for c in 'abc'[:int(kind[5:] or 3)]]; time.sleep(float(d)); wfm.start_process(s,INV,btn(INV,'Confirm'),sources=ds)
            else: ds=[make(kind,label,k)]; time.sleep(float(d)); press(INV,'Confirm',ds[0])
            t0=time.time(); ok=None
            while time.time()-t0<secs:
                R=[look(x) for x in ds]
                if all(right(r) for r in R): ok=time.time()-t0; break
                time.sleep(2)
            time.sleep(6); return kind,d,ds,[look(x) for x in ds],ok
        except Exception as e: return kind,d,[],[{'SCRIPT':repr(e)[:200]}],None
    cust(label); Q=[tuple(x.split(':')) for x in sys.argv[2].split(',')]; t=hms()
    with cf.ThreadPoolExecutor(len(Q)) as ex: res=list(ex.map(go,enumerate(Q,1)))
    n=0
    for kind,d,ds,R,ok in res:
        g=bool(R) and all('SCRIPT' not in r and right(r) for r in R); n+=g; say('RIGHT' if g else 'WRONG',kind,f'confirmed {d} s after its lines,',f'booked after {ok:.0f} s' if ok else 'not booked',*[ {k:v for k,v in r.items() if v not in('',None) and k not in('credit','pay')} for r in R],ds if not g else '')
        with open(f'{FIX}/work/fy/b13.jsonl','a') as h: h.write(json.dumps(dict(at=stamp(),label=label,kind=kind,d=d,docs=ds,state=R,ok=g),ensure_ascii=False)+'\n')
    say(t,n,'of',len(res),'right')
