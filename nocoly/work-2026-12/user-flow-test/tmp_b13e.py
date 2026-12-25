import sys; sys.path.insert(0,'/home/user/odoo/nocoly/build')
from fixlib import *
import fixlib
r=fixlib.s.api_call('Worksheet','GetFilterRows',{'worksheetId':ws_id('Taxes'),'viewId':ws_id('Taxes'),'pageSize':200,'pageIndex':1,'notGetTotal':False})
d=r.get('data',r); rows=d if isinstance(d,list) else d.get('data',[])
w=Sheet('Taxes','FIN-B13','finance'); g=lambda n:w.c(n)['controlId']
def rel(v):
    try: return ','.join(x.get('name','') for x in json.loads(v or '[]'))
    except Exception: return v
print(len(rows))
for x in rows: print(x['rowid'][:8],x.get(g('Tax Name')),'|',x.get(g('Amount')),'|',(x.get(g('Tax Type')) or '')[:12],'|',rel(x.get(g('Tax Account'))),'|',rel(x.get(g('Refund Tax Account'))),'| aff',x.get(g('Affect Base of Subsequent Taxes')),x.get(g('Base Affected by Previous Taxes')))
