"""python3 cmp.py <order row id>: per order line, ordered and in operations; who made them; the runs of the two workflows"""
from who import *; from hist2 import runs
LF=fields(LINES); ORD=[k for k,c in LF.items() if c['controlName']=='Orders' and c['type']==29][0]; Q='6ab0c864e43d174ab37535fb'
def cmp(order,verbose=True):
    o=rows(ORDERS,[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'values':[order]}]); d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ORDERS,'rowId':order,'getType':1,'appId':'6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','getTemplate':False}); d=d.get('data',d); r=json.loads(d['rowData'])
    num=r.get('6ab0a141805aef703286cf7f'); tr,m=order_moves(order); ln=sorted(rows(LINES,[rel(ORD,order)]),key=lambda x:x['ctime']); pos={x['rowid']:i+1 for i,x in enumerate(ln)}
    with cf.ThreadPoolExecutor(8) as ex: who=list(ex.map(maker,m))
    per=collections.defaultdict(list)
    for x,w in zip(m,who):
        if 'fce4e631' in str(x.get(ST)) : continue
        per[(ids(x.get(SOL)) or ['?'])[0]].append((float(x.get(DEM) or 0),'F' if 'reaches its delivery' in w[0] else 'M' if 'Sales line to Stock Move' in w[0] else w[0][:25],x['ctime'][11:]))
    bad=[(pos[x['rowid']],float(x.get(Q) or 0),per.get(x['rowid'])) for x in ln if abs(float(x.get(Q) or 0)-sum(a for a,_,_ in per.get(x['rowid'],[])))>1e-6]; two=[(pos[k],v) for k,v in per.items() if len(v)>1 and k in pos]
    print(num,'lines',len(ln),'ordered',sum(float(x.get(Q) or 0) for x in ln),'| transfers',len(tr),'operations',sum(map(len,per.values())),'demand',sum(a for v in per.values() for a,_,_ in v),'| lines that differ',bad[:8],'| lines with two operations',two[:6],'| mark',repr(r.get(json.load(open('ids.json'))['mark'])),'check',repr(r.get('6b10b5bb7b41a95eb71fd7c5')))
    if verbose and m: print('  made',m[0]['ctime'][11:],'-',m[-1]['ctime'][11:],collections.Counter(w[0][:60] for w in who))
    for w,n in (('6afaa371714186313dc33390','maker'),('6b10b5cd406cffbe8a9f893f','follower')): print('  ',n,[(x['createDate'][11:],(x.get('completeDate') or '')[11:],x['status']) for x in runs(w,pages=1) if x.get('title')==num])
if __name__=='__main__':
    for o in sys.argv[1:]: cmp(o)
