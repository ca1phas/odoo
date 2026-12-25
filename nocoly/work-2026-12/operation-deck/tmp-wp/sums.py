"""the same sums without the page: python3 sums.py <from> <to> [shop name]"""
import sys,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import json as J
def rows(w,f):
    out=[]; p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id(w),'pageSize':500,'pageIndex':p,'searchType':1,'status':1,'getType':7,'keyWords':'','filterControls':f,'sortControls':[],'appId':APP}); r=r.get('data',r) if isinstance(r,dict) else r; r=r if isinstance(r,list) else r.get('data',[]); out+=r
        if len(r)<500: return out
        p+=1
def fid(w,n):
    d=json.load(open(f'{UAT}/snap/ws/{ws_id(w)}.json')); return next(c['controlId'] for c in d['info']['template']['controls'] if c['controlName']==n and c['type'] not in (22,52))
def rel(v):
    try: a=J.loads(v) if isinstance(v,str) else v
    except Exception: return []
    return a if isinstance(a,list) else []
def n(v):
    try: return float(v)
    except Exception: return 0.0
a,b=sys.argv[1:3]; shop=sys.argv[3] if len(sys.argv)>3 else ''
O={k:fid('POS Orders',k) for k in ['Order Reference','Status','Total','Taxes','Order Date','Point of Sale','Change Given','Rounding','Session','Cashier']}
dr=[{'controlId':O['Order Date'],'dataType':16,'spliceType':1,'filterType':31,'dateRange':18,'minValue':a+' 00:00:00','maxValue':b+' 23:59:59'}]
d=json.load(open(f"{UAT}/snap/ws/{ws_id('POS Orders')}.json")); st=next(c for c in d['info']['template']['controls'] if c['controlId']==O['Status']); key={o['key']:o['value'] for o in st['options']}
os_=[o for o in rows('POS Orders',dr) if key.get((rel(o[O['Status']]) or [''])[0]) in ('Paid','Posted') and (not shop or (rel(o.get(O['Point of Sale'])) or [{}])[0].get('name')==shop)]
g=[n(o.get(O['Total'])) for o in os_]; print('orders',len(os_),'net',round(sum(g),2),'gross',round(sum(x for x in g if x>0),2),sum(x>0 for x in g),'refunds',round(sum(x for x in g if x<0),2),sum(x<0 for x in g),'tax',round(sum(n(o.get(O['Taxes'])) for o in os_),2),'change',round(sum(n(o.get(O['Change Given'])) for o in os_),2),'rounding',round(sum(n(o.get(O['Rounding'])) for o in os_),2))
ids={o['rowid'] for o in os_}; P={k:fid('POS Payments',k) for k in ['POS Order','Payment Method','Amount']}; pay={}
for i in range(0,len(os_),100):
    for p in rows('POS Payments',[{'controlId':P['POS Order'],'dataType':29,'spliceType':1,'filterType':24,'values':[o['rowid'] for o in os_[i:i+100]]}]):
        m=(rel(p[P['Payment Method']]) or [{}])[0].get('name'); pay[m]=round(pay.get(m,0)+n(p.get(P['Amount'])),2)
print('tendered',pay,'together',round(sum(pay.values()),2))
h={}
for o in os_:
    if n(o.get(O['Total']))>0: k=o[O['Order Date']][11:13]; h[k]=round(h.get(k,0)+n(o.get(O['Total'])),2)
print('hours',dict(sorted(h.items())))
