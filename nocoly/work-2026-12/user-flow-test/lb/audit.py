"""python3 lb/audit.py <since>   do the stock balances of the lines made since then add up?  (read-only)"""
import sys,json,collections
from lib import *
st=Sheet('Stock'); C={c['controlName']:c['controlId'] for c in st.controls}
L=Sheet('Stock Move Lines'); LC={c['controlName']:c['controlId'] for c in L.controls if c['type'] not in (22,52)}
sid=lambda v: json.loads(v)[0]['sid'] if v and v.startswith('[{') else ''
def page(ws,flt,p,size=200):
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws,'viewId':ws,'appId':APP,'searchType':1,'status':1,'pageSize':size,'pageIndex':p,'keyWords':'','filterControls':flt,'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); d=r if isinstance(r,list) else r.get('data',r); return d if isinstance(d,list) else d.get('data')
bal=set(); n=0
for p in range(1,30):
    R=page(L.id,[],p)
    for r in R:
        if r['ctime']>=sys.argv[1]: n+=1; bal|={sid(r.get(LC['Source Stock Balance'])),sid(r.get(LC['Destination Stock Balance']))}
    if not R or R[-1]['ctime']<sys.argv[1]: break
bal.discard(''); print(n,'lines since',sys.argv[1],'on',len(bal),'balances')
import concurrent.futures as cf
def one(b):
    x=s.api_call('Worksheet','GetRowDetail',{'worksheetId':st.id,'rowId':b,'getType':1,'appId':APP,'getTemplate':False}); d=x.get('data',x); r=json.loads(d.get('rowData') or '{}'); out=[]
    for rel,rol in (('Incoming Ledger Lines','Incoming Posted Quantity'),('Outgoing Ledger Lines','Outgoing Posted Quantity')):
        tot=0;k=0
        for p in range(1,12):
            q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':st.id,'rowId':b,'controlId':C[rel],'pageIndex':p,'pageSize':200,'getWorksheet':False}); q=q if isinstance(q,list) else q.get('data',q); q=q if isinstance(q,list) else q.get('data') or []
            for l in q:
                if '74349f32-44c3-4958-918a-76e94e66c1de' in (l.get(LC['Status']) or ''): tot+=float(l.get(LC['Quantity']) or 0); k+=1
            if len(q)<200: break
        out.append((rol,float(r.get(C[rol]) or 0),round(tot,6),k))
    return b,r.get(C['Balance Reference']),r.get(C['Location Path']),out
if __name__=='__main__':
    with cf.ThreadPoolExecutor(10) as ex: O=list(ex.map(one,sorted(bal)))
    bad=[o for o in O if any(abs(a-b)>1e-4 for _,a,b,_ in o[3])]
    print(len(O),'balances read,',len(bad),'do not add up'); [print('  ',*b) for b in bad[:30]]
