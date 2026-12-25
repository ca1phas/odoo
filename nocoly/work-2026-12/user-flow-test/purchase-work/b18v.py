from fixlib import *
import collections, re
L=Sheet('Purchase Order Lines'); P=Sheet('Purchase Orders'); C=Sheet('Contacts')
new=json.load(open('purchase-work/b18.po.json')); A,B=new['Received Lines Ordered (Service)'],new['Received on Time (Service)']
def det(ws,rid):
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':rid,'appId':APP,'getType':1}); d=r.get('data',r); x=d.get('rowData',d); return json.loads(x) if isinstance(x,str) else x
n=lambda x: float(x or 0)
def sid(v):
    try: return json.loads(v)[0]['sid']
    except Exception: return ''
if __name__=='__main__':
    R=json.load(open('purchase-work/lines.json')); i={k:L.c(k)['controlId'] for k in('Quantity','Received Qty','Quantity On Time','Product Type','Order Reference')}
    rec=[r for r in R if n(r.get(i['Received Qty']))>0]
    with cf.ThreadPoolExecutor(8) as ex: D=list(ex.map(lambda r:det(L.id,r['rowid']),rec))
    want=collections.defaultdict(lambda:[0,0])
    for r,d in zip(rec,D):
        o=sid(r[i['Order Reference']])
        if 'e13e412c' in str(r.get(i['Product Type'])): continue
        want[o][0]+=n(d.get(i['Quantity'])); want[o][1]+=n(d.get(i['Quantity On Time']))
    with cf.ThreadPoolExecutor(8) as ex: O=dict(zip(want,ex.map(lambda o:det(P.id,o),want)))
    bad=[(O[o].get(P.c('Order Reference')['controlId']),want[o],O[o].get(A),O[o].get(B)) for o in want if abs(n(O[o].get(A))-want[o][0])>.005 or abs(n(O[o].get(B))-want[o][1])>.005]
    print(len(want),'orders; wrong',len(bad),bad[:6]); json.dump([want,O],open('purchase-work/b18.want.json','w'))
