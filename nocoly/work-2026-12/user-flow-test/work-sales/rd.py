import sys,json; sys.path.insert(0,'.')
from hap_cli.core.session import Session
s=Session.load('nocoly'); SEEN=open('/tmp/claude-0/s/904649822862/scratchpad/uat/work-sales/seen.id').read().strip()
OR='6ab0a424e54d2a34fa4e7a30'
def lines(order):
    from fixlib import ws_id
    O=ws_id('Orders'); 
    r=s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':O,'resultType':3}); r=r.get('data',r)
    c=[c for c in r['controls'] if c['controlName']=='Order Lines'][0]['controlId']
    d=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':O,'rowId':order,'controlId':c,'pageIndex':1,'pageSize':50,'getWorksheet':False}); d=d.get('data',d)
    for x in (d if isinstance(d,list) else d.get('data') or d.get('rows') or []):
        if not isinstance(x,dict): continue
        print(x['rowid'], x.get('6ab0c864e43d174ab37535f9') or '', 'qty',x.get('6ab0c864e43d174ab37535fb'),'price',x.get('6ab0ca1be43d174ab3753657'),'disc',x.get('6ab0ca1be43d174ab3753658'),'key',x.get('6abd2a8e5e337edf2bf159b2'),'seen',x.get(SEEN),'rule',x.get('6abd25325e337edf2bf15972'),'comp',x.get('6abd25325e337edf2bf1596f'))
for o in sys.argv[1:]: print(o); lines(o)
