"""E2E-FIN-B12: payments confirmed d seconds after they were saved.   python3 fy_b12.py <label> <d1,d2,…> [wait]
   prints for each: payment status and number, its entries (count, status, number, total), items, and whether all is right"""
from fy_lib import *
JR,ME_='f1e63e05-5a77-44f2-8f23-0f0b058b2ec7','2429c2f7-57a7-4712-802e-8ba18c885bc3'      # TEST 26DEC FIN x3 bank journal, its Manual Payment
CU=json.load(open(f'{FIX}/work/fy/cust.json'))['id'] if os.path.exists(f'{FIX}/work/fy/cust.json') else None
if not CU:
    CU=add(CON,{'Name':'TEST 28DEC FY Kunde'}) ; json.dump({'id':CU},open(f'{FIX}/work/fy/cust.json','w')); say('customer made',CU); time.sleep(6)
def make(i,d,label,inv=None,amount=None):
    vals={'Status':'Draft','Payment Type':'Receive','Partner Type':'Customer','Customer/Vendor':CU,'Journal':JR,'Payment Method':ME_,'Date':f'{now():%Y-%m-%d}','Amount':amount or str(11+i),'Memo':f'TEST 28DEC FY {label} {i} d{d}'}
    if inv: vals['Invoices']=inv
    t0=time.time(); p=add(PAY,vals); a=time.time()-t0; t1=time.time(); time.sleep(max(0,d-0)); tp=hms(); press(PAY,'Confirm',p); return p,d,a,tp,time.time()-t1
def look(p):
    x=one(PAY,p); es=linked(INV,'Payment',p); r=dict(status=val(PAY,'Status',x),number=val(PAY,'Number',x),entries=len(es))
    if es:
        e=es[0]; r.update(estatus=val(INV,'Status',e),enumber=val(INV,'Number',e),total=val(INV,'Total',e)); r['items']=len(linked('6b1520bb6833155b66a413d8','Journal Entry',e['rowid'])); r['entry']=e['rowid']
    return r
def right(r,amount=None): return r['status']=='Paid' and r['entries']==1 and r.get('estatus')=='Posted' and r['number'] not in('','Draft') and r['number']==r.get('enumber') and r['items']==2 and (amount is None or float(r['total'])==float(amount))
if __name__=='__main__':
    label=sys.argv[1]; ds=[float(x) for x in sys.argv[2].split(',')]; wait=int(sys.argv[3]) if len(sys.argv)>3 else 55
    say(hms(),'start',len(ds),'payments')
    with cf.ThreadPoolExecutor(len(ds)) as ex: L=list(ex.map(lambda q: make(q[0],q[1],label),enumerate(ds,1)))
    time.sleep(wait); bad=0
    for i,(p,d,a,tp,took) in enumerate(L,1):
        r=look(p); ok=right(r,11+i); bad+=not ok
        say(f"d={d:<4} pressed {tp}", 'RIGHT' if ok else 'WRONG', {k:v for k,v in r.items() if k!='entry'}, p)
        with open(f'{FIX}/work/fy/b12.jsonl','a') as h: h.write(json.dumps(dict(at=stamp(),label=label,p=p,d=d,pressed=tp,ok=ok,**r))+'\n')
    say(hms(),len(L)-bad,'right',bad,'wrong')
