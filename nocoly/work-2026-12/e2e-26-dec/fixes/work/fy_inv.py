"""own TEST invoices, confirmed, one line each.   fy_inv.py <how many> <amount> <label>  -> fixes/work/fy/inv.json (list of record ids, unused ones)"""
from fy_lib import *
SJ='ee455f5b-ae69-48b1-b769-024148a06abe'; CU=json.load(open(f'{FIX}/work/fy/cust.json'))['id']; POOL=f'{FIX}/work/fy/inv.json'
def pool(): return json.load(open(POOL)) if os.path.exists(POOL) else []
def take(n):
    l=pool(); assert len(l)>=n,f'only {len(l)} invoices left'; json.dump(l[n:],open(POOL,'w')); return l[:n]
def make(i,amount,label):
    d=add(INV,{'Customer / Vendor':CU,'Journal':SJ,'Type':'Customer Invoice','Status':'Draft','Customer Reference':f'TEST 28DEC FY {label} {i}'}); time.sleep(3)
    add(LINES,{'Invoice':d,'Label':f'TEST 28DEC FY {label} {i}','Quantity':'1','Unit Price':str(amount),'Display Type':'Product','Sequence':'1'}); t0=time.time()
    while time.time()-t0<40 and float(val(INV,'Total',one(INV,d)) or 0)<=0: time.sleep(2)
    time.sleep(5); press(INV,'Confirm',d); t0=time.time()
    while time.time()-t0<60:
        x=one(INV,d)
        if val(INV,'Status',x)=='Posted' and float(val(INV,'Amount Due',x) or 0)>0: return d,val(INV,'Number',x),val(INV,'Amount Due',x)
        time.sleep(2)
    return d,'NOT POSTED',str({n:val(INV,n,one(INV,d)) for n in('Status','Total','Amount Due','Why it was not confirmed')})
if __name__=='__main__':
    n,amount,label=int(sys.argv[1]),float(sys.argv[2]),sys.argv[3]
    with cf.ThreadPoolExecutor(n) as ex: L=list(ex.map(lambda i: make(i,amount,label),range(1,n+1)))
    for x in L: print(x)
    good=[x[0] for x in L if x[1]!='NOT POSTED']; json.dump(pool()+good,open(POOL,'w')); print(hms(),len(pool()),'invoices ready')
