"""claims (Expenses) of our tests with the payments of their receipts.  fy_exp.py list | cancel <claim> <gap seconds> | look <claim>"""
from fy_lib import *
A=sys.argv[1:]
def claim(x): return {n:val(EXP,n,x) for n in('Name','Description','Status','Amount Due','Total','Paid By','Message') if any(c['controlName']==n for c in ctr(EXP))}
def receipt(x): i=sids(EXP,'Journal Entry',x); return i[0] if i else None
def pays(d):
    out=[]
    for p in rows(PAY,[{'controlId':ct(PAY,'Invoices')['controlId'],'dataType':29,'spliceType':1,'filterType':24,'dynamicSource':[],'values':[d]}],10): out.append((p['rowid'],val(PAY,'Status',p),val(PAY,'Number',p),val(PAY,'Expense',p)[:30]))
    return out
def show(cid):
    x=one(EXP,cid); d=receipt(x); r=one(INV,d) if d else None
    return claim(x),({'doc':val(INV,'Number',r),'type':val(INV,'Type',r),'state':val(INV,'Status',r),'paid':val(INV,'Payment Status',r),'due':val(INV,'Amount Due',r)} if r else None)
if __name__=='__main__':
    if A[0]=='list':
        print([c['controlName'] for c in ctr(EXP) if c['type'] not in(22,52)][:45])
        L=rows(EXP,[],60,[{'controlId':'ctime','datatype':16,'isAsc':False}])
        for x in L:
            st=val(EXP,'Status',x); d=receipt(x)
            if st in('Paid','In Payment','Posted') and d: print(x['ctime'][5:16],st,'|',str(claim(x).get('Description') or claim(x).get('Name'))[:44],'|',val(EXP,'Journal Entry',x)[:22],'| payments',[(p[1],p[2],p[3]) for p in pays(d)],x['rowid'])
    if A[0]=='look': print(show(A[1]))
    if A[0]=='cancel':
        x=one(EXP,A[1]); d=receipt(x); P=[p for p in pays(d) if p[1]=='Paid']; assert len(P)==1,P; p=P[0][0]; gap=float(A[2]); print(hms(),'before',show(A[1]),P)
        press(PAY,'Reset to Draft',p); print(hms(),'Reset to Draft'); time.sleep(gap); press(PAY,'Cancel',p); print(hms(),'Cancel'); t0=time.time(); last=None
        while time.time()-t0<float(A[3] if len(A)>3 else 200):
            c,r=show(A[1]); y=one(PAY,p); v=(c.get('Status'),c.get('Amount Due'),(r or {}).get('paid'),(r or {}).get('due'),val(PAY,'Status',y),'names '+val(PAY,'Invoices',y),'entry '+(val(PAY,'Journal Entry',y) or '-'))
            if v!=last: print(hms(),f'+{time.time()-t0:.0f}s',v,flush=True); last=v
            time.sleep(4)
