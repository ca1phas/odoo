# eight ordinary new projects at once: none may be taken for a copy of itself, dates and order line must stay
from lc import *
from hap_cli.core import record as rec
PR=ws_id('Projects'); C={}
for c in Sheet('Projects').controls: C.setdefault(c['controlName'],c['controlId'])
TS='6b201ca7050e3b2a11d0d7b2'; me=json.dumps([{'accountId':'f6e0fd6a-2667-4397-a758-e7333e49f24d'}]); cust=json.dumps([{'sid':'dc94b4bc-0e71-4570-a257-76dadc92009f'}]); line=json.dumps([{'sid':'e4a552ee-1f33-46a2-9d5e-780e511d1321'}])
def mk(n):
    v=[{'controlId':C['Name'],'type':2,'value':f'TEST UAT PROJECT L14 new {n}'},{'controlId':C['Project Manager'],'type':26,'value':me},{'controlId':C['Customer'],'type':29,'value':cust},{'controlId':TS,'type':36,'value':'1'},{'controlId':C['Active'],'type':36,'value':'1'},
       {'controlId':C['Start Date'],'type':15,'value':'2027-02-01'},{'controlId':C['Expiration Date'],'type':15,'value':'2027-02-28'}]+([{'controlId':C['Sales Order Item'],'type':29,'value':line}] if n in (1,2) else [])
    r=rec.create_record(s,PR,v,app_id=APP,check_rules=False); d=r.get('data',r) if isinstance(r,dict) else r; return n,(d.get('rowid') or d.get('rowId') or (d.get('data') or {}).get('rowid') if isinstance(d,dict) else d)
print(stamp())
with cf.ThreadPoolExecutor(8) as ex: R=list(ex.map(mk,range(1,9)))
print(R); json.dump(R,open('lc_6.json','w'))
