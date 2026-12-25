"""python3 twoshelf_out.py make <label> <qty>  |  state     a delivery of TEST UAT WMS B Paint from the shelves; the reservation chooses the lines"""
import sys; A_=sys.argv[1:]; sys.argv=['x','a','b']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf.py').read().split("if __name__")[0])
P_='/tmp/claude-0/s/904649822862/scratchpad/dates/twoshelf_out.json'; OUT='275e9eb1-a87d-480c-8542-cccd8d035a10'
LOCS=Sheet('Locations','LOOK','dates'); S_=Sheet('Stock','LOOK','dates'); BC={c['controlName']:c['controlId'] for c in S_.controls if c['type'] not in(22,52)}; LT=Sheet('Lots & Serial Numbers','LOOK','dates'); OH='6b2d190e3c113f177063c2a2'
nm=lambda v:json.loads(v)[0]['name'] if v and str(v).startswith('[{') else ''
def show(t):
    for l in lines(t):
        x=row(SML,l['rowid']); a,b=sid(x.get(LC['Source Stock Balance'])),sid(x.get(LC['Destination Stock Balance'])); A=row(ST,a) if a else {}; B=row(ST,b) if b else {}
        print('  ',nm(x.get('6ac327555e337edf2bf1bfa8')),'->',nm(x.get('6ac327555e337edf2bf1bfa6')),'lot',nm(x.get(LC['Lot/Serial Number'])),'qty',x.get(LC['Quantity']),'| from shelf: on hand',A.get(BC['On Hand']),'out',A.get(BC['Outgoing Posted Quantity']),'reserved',A.get(BC['Reserved']),'| to: in',B.get(BC['Incoming Posted Quantity']))
if A_[0]=='make':
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':LOCS.id,'appId':APP,'viewId':LOCS.id,'pageIndex':1,'pageSize':50,'searchType':1,'status':1,'getType':7,'sortControls':[],'filterControls':[],'keyWords':'Partners/Customers'}); d=r.get('data',r); d=d.get('data') if isinstance(d,dict) else d; tt=[c for c in LOCS.controls if c.get('attribute')==1][0]['controlId']; cu=[x['rowid'] for x in d if x.get(tt)=='Partners/Customers'][0]
    t=cli(TR,[{'id':'6ac3275b896787ba36304b44','value':[OUT]},{'id':'6ac313b75e337edf2bf1ba05','value':[CT]},{'id':'6ac3275b896787ba36304b3e','value':[STK]},{'id':'6ac3275b896787ba36304b3c','value':[cu]},{'id':'6ac313b75e337edf2bf1ba09','value':A_[1]}])
    m=cli(SM,[{'id':'6ac327555e337edf2bf1bf5c','value':[t]},{'id':'6ac327555e337edf2bf1bf62','value':[PV]},{'id':'6ac322a60e590eb436fe2d92','value':float(A_[2])},{'id':'6ac327555e337edf2bf1bf66','value':[UN]},{'id':'6ac327555e337edf2bf1bf4c','value':[STK]},{'id':'6ac327555e337edf2bf1bf48','value':[cu]}]); json.dump({'t':t,'m':m},open(P_,'w')); print('delivery',t)
else:
    t=json.load(open(P_))['t']; x=row(TR,t); T=Sheet('Transfers','LOOK','dates'); OPT={o['key']:o['value'] for c in T.controls if c['controlId']=='6ac313b75e337edf2bf1ba0a' for o in c['options']}; print(x.get([c['controlId'] for c in T.controls if c['controlName']=='Reference'][0]),OPT.get(json.loads(x.get('6ac313b75e337edf2bf1ba0a') or '[""]')[0])); show(t); print('lot UWBP-1 on hand',row(LT.id,'925e7002-0c46-4a74-b777-8182c90c9b55').get(OH))
