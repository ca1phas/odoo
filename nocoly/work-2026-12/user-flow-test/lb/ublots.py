"""python3 lb/ublots.py <row id of an unbuild order>   its state and transfers, and whether the lots named are those of its lines"""
import sys,json
I=sys.argv[1]; sys.argv=[sys.argv[0]]
from lots import *
UB='6b29ff7360452c88e554e7f3'; K=json.load(open('lb/ub.json')); w=Sheet('Unbuild Orders'); N={c['controlName']:c for c in w.controls}; r=row(UB,I)
st={o['key']:o['value'] for o in N['Status']['options']}; print(r.get(N['Reference']['controlId']),[st.get(x) for x in json.loads(r[N['Status']['controlId']])])
for nm,f,t in (('Lots Used',K['U'],'Product Transfer'),('Lots Made',K['K'],'Components Transfer')):
    v=r.get(N[t]['controlId']) or '[]'; tr=json.loads(v); have=[x['rowid'] for x in pages(UB,I,f)]; L=pages(TR,tr[0]['sid'],'6ac327555e337edf2bf1bfb5') if tr else []; want={sid(x.get(LL)) for x in L}-{''}
    print('  ',nm,len(have),'named;',tr[0]['name'] if tr else '-',len(L),'lines with',len(want),'lots; missing',len(want-set(have)),'too many',len(set(have)-want))
