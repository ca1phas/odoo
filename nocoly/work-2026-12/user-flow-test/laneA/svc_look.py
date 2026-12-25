from rows import *
P=Sheet('Repair Parts'); M=Sheet('Stock Moves'); R=Sheet('Repair Orders'); MST='6ac322a60e590eb436fe2d95'
pr=rows(P.id); so=opts(M,MST); ro=opts(R,'Status'); ty=opts(P,'Type'); print(len(pr),'parts')
SM=P.c('Stock Move')['controlId']; LS=P.c('Stock Move Status')['controlId']; RS=P.c('Status of the Repair')['controlId']; RO=P.c('Repair Order')['controlId']; TY=P.c('Type')['controlId']; PD=P.c('Product')['controlId']; DM=P.c('Demand')['controlId']
import collections; bad=0; C=collections.Counter()
for x in pr:
    m=rel(x.get(SM)); 
    if not m: C[('no move',opt(ty,x.get(TY)),opt(ro,x.get(RS)))]+=1; continue
    a=row(M.id,m[0][0]); st=opt(so,a.get(MST)); lk=opt(so,x.get(LS)); C[(st,lk,opt(ty,x.get(TY)),opt(ro,x.get(RS)))]+=1
    if st!=lk: bad+=1; print('differs',rel(x.get(RO)),rel(x.get(PD)),'move',st,'look-up',lk)
print(bad); 
for k,v in C.most_common(): print(v,k)
