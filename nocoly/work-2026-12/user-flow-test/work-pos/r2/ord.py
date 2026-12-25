import sys; sys.path.insert(0,'.')
from fixlib import *
W=Sheet('POS Orders'); I=W.id
for ref in sys.argv[1:]:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':I,'viewId':I,'pageSize':3,'pageIndex':1,'keyWords':ref}); d=r.get('data',r); d=d if isinstance(d,list) else d.get('data',d); o=next(x for x in d if x[W.c("Order Reference")["controlId"]]==ref)
    out=[ref]
    for n in('Status','Total','Amount Paid','Delivery Transfer','Return Transfer','Inventory Status','Inventory Error','Refundable Qty','Refund Of'):
        c=W.c(n); v=str(o.get(c['controlId']) or '')
        if c['type']==11: v={x['key']:x['value'] for x in c['options']}.get((json.loads(v) or [''])[0] if v else '','')
        out.append(n+'='+(','.join(re.findall(r'"name":"([^"]*)"',v)) if c['type']==29 else v))
    print(' | '.join(out))
