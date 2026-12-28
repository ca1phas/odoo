"""Make a quotation over the API as the form saves it (order and lines in one request), optionally confirm it.
   mk.py <number of lines> [--products ab|a|many] [--qty n] [--confirm SECONDS]     prints the order's number and id; own records only (buyer and items TEST 28DEC B34)"""
from log import *; import argparse
from hap_cli.core import record as R
D=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/state.json')); s.default_project_id=getattr(s,'default_project_id','') or ''
def ov(ws,name,label): return next(k for k,v in opt2(ws,name).items() if v==label)
def opt2(ws,name): c=next(c for c in F(ws).values() if c['controlName']==name and c['type'] in (9,11)); return {o['key']:o['value'] for o in c['options']}
def model():
    """what the form filled on S01844: ids of the unit, the tax, the tax mode, the warehouse, the salesperson"""
    p='/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/model.json'
    import os
    if os.path.exists(p): return json.load(open(p))
    o=find('S01844'); l=rows(LINES,[rel('6ab0c740e43d174ab37535b1',o['rowid'])],1)[0]; g=lambda ws,x,n,t: x.get(fid(ws,n,t)); sid=lambda v: json.loads(v)[0]['sid']
    m=dict(unit=sid(g(LINES,l,'Unit',29)),tax=sid(g(LINES,l,'Taxes',29)),mode=json.loads(g(ORDERS,o,'Tax Mode',11)),wh=sid(g(ORDERS,o,'Warehouse',29)),seller=json.loads(g(ORDERS,o,'Salesperson',26))[0]['accountId'],create=json.loads(g(ORDERS,o,'Create',9)))
    json.dump(m,open(p,'w')); return m
def line(i,variant,qty,price,m,**more):
    c=lambda n,t=None: fid(LINES,n,t)
    v=[(c('Sequence',6),more.get('seq','10')),(c('Display Type',11),json.dumps([ov(LINES,'Display Type','Product')])),(c('Product',29),json.dumps([{'sid':variant}])),(c('Description',2),f'line {i}'),(c('Quantity',6),str(qty)),(c('Unit',29),json.dumps([{'sid':m['unit']}])),(c('Taxes',29),json.dumps([{'sid':m['tax']}])),(c('Unit Price',8),str(price)),(c('Lead Time',6),'0')]
    return [{'controlId':k,'value':x} for k,x in v]
def make(n,prod='ab',qty=None,price=None):
    m=model(); c=lambda n,t=None: fid(ORDERS,n,t); t=dt.datetime.utcnow()+dt.timedelta(hours=8)
    pv=lambda i: {'ab':D['aV'] if i%2 else D['bV'],'a':D['aV']}[prod]
    L=[line(i,pv(i),qty or i%4+1,price or round(i+0.39,2),m) for i in range(1,n+1)]
    v=[(c('Customer',29),json.dumps([{'sid':D['buyer']}])),(c('Invoice Address',29),json.dumps([{'sid':D['buyer']}])),(c('Quotation/Order Date',16),t.strftime('%Y-%m-%d %H:%M:%S')),(c('Expiration',15),(t+dt.timedelta(days=30)).strftime('%Y-%m-%d')),(c('Status',11),json.dumps([ov(ORDERS,'Status','Quotation')])),(c('Tax Mode',11),json.dumps(m['mode'])),(c('Salesperson',26),json.dumps([{'accountId':m['seller']}])),(c('Create',9),json.dumps(m['create'])),(c('Warehouse',29),json.dumps([{'sid':m['wh']}])),(c('Order Lines',34),json.dumps(L,ensure_ascii=False))]
    r=R.create_record(s,ORDERS,[{'controlId':k,'value':x} for k,x in v],app_id=APP,check_rules=False,fill_defaults=False)
    rid=R._extract_new_row_id(r) or (r.get('data') or {}).get('rowid'); return rid
if __name__=='__main__':
    ap=argparse.ArgumentParser(); ap.add_argument('n',type=int); ap.add_argument('--products',default='ab'); ap.add_argument('--qty',type=int); a=ap.parse_args()
    t0=time.time(); rid=make(a.n,a.products,a.qty); o=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ORDERS,'rowId':rid,'appId':APP,'getType':1}); o=o.get('data',o)
    rd=o.get('rowData') or o; rd=json.loads(rd) if isinstance(rd,str) else rd
    print(rd.get('6ab0a141805aef703286cf7f'),rid,'made at',(dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%H:%M:%S'),f'{time.time()-t0:.1f}s','lines',rd.get(fid(ORDERS,'Order Lines',34)))
    st=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/orders.json')) if __import__('os').path.exists('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/orders.json') else []
    st.append([rd.get('6ab0a141805aef703286cf7f'),rid,a.n,a.products,(dt.datetime.utcnow()+dt.timedelta(hours=8)).strftime('%Y-%m-%d %H:%M:%S')]); json.dump(st,open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/b34/orders.json','w'))
