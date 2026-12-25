"""python3 lb/bal.py <transfer>..   the balances of its lines against the posted quantity of every line on them"""
import sys,json,concurrent.futures as cf
from lib import *
from state import row,rel
st=Sheet('Stock'); C={c['controlName']:c['controlId'] for c in st.controls}
POST='6ac5a81f0e590eb436fe627f'; SB,DB=[c['controlId'] for c in Sheet('Stock Move Lines').controls if c['controlName'] in ('Source Stock Balance','Destination Stock Balance')]
names={c['controlId']:c['controlName'] for c in Sheet('Stock Move Lines').controls}; S=[k for k,v in names.items() if v=='Source Stock Balance'][0]; D=[k for k,v in names.items() if v=='Destination Stock Balance'][0]
sid=lambda v: json.loads(v)[0]['sid'] if v and v.startswith('[{') else ''
def kids(b,rf):
    out=[]
    for p in range(1,12):
        q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':st.id,'rowId':b,'controlId':C[rf],'pageIndex':p,'pageSize':200,'getWorksheet':False}); q=q if isinstance(q,list) else q.get('data',q); q=q if isinstance(q,list) else q.get('data') or []; out+=[x['rowid'] for x in q]
        if len(q)<200: return out
def check(b):
    r=row(st.id,b); o=[]
    for rf,ro in (('Incoming Ledger Lines','Incoming Posted Quantity'),('Outgoing Ledger Lines','Outgoing Posted Quantity')):
        with cf.ThreadPoolExecutor(8) as ex: t=round(sum(ex.map(lambda i: float(row(SML,i).get(POST) or 0),kids(b,rf))),6)
        o.append((ro.split()[0],float(r.get(C[ro]) or 0),t))
    return r.get(C['Balance Reference']),r.get(C['Location Path']),o,all(abs(a-t)<1e-6 for _,a,t in o)
for T in sys.argv[1:]:
    q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':TR,'viewId':TR,'appId':APP,'searchType':1,'status':1,'pageSize':5,'pageIndex':1,'keyWords':T,'filterControls':[],'sortControls':[],'isGetWorksheet':False}); q=q if isinstance(q,list) else q.get('data',q); q=q if isinstance(q,list) else q.get('data'); t=[x for x in q if x['6ac313b75e337edf2bf1ba04']==T][0]
    B=[]
    for l in rel(TR,t['rowid'],'6ac327555e337edf2bf1bfb5')[:12]:
        x=row(SML,l['rowid']); B+=[sid(x.get(S)),sid(x.get(D))]
    print(T); [print('   ','OK  ' if c[3] else 'WRONG',*c[:3]) for c in map(check,dict.fromkeys(b for b in B if b))]
