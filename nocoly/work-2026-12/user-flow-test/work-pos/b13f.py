import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import worksheet as _ws
w=Sheet('POS Payments','POS-B13','pos'); V='6b2de56f60452c88e55a1c74'
lock(w.id,'POS-B13','pos')
try:
    cur=_ws.get_switches(s,w.id); b=w._backup('switches',cur)
    l=[]
    for e in cur:
        x=_ws._switch_wire_fields(e)
        if e['type'] in (28,39): x['viewIds']=[V]
        if e['type'] in _ws._SYNTHETIC_SWITCHES: continue
        l.append(x)
    s.api_call('Worksheet','BatchEditSwitch',{'worksheetId':w.id,'switchList':l})
    new=_ws.get_switches(s,w.id)
    o={e['type']:e for e in cur}
    print([ (o.get(e['type']),e) for e in new if e!=o.get(e['type'])])
    change_log(kind='switch',id=w.id,name='POS Payments',finding='POS-B13',lane='pos',what='Delete and batch delete only in the view Unpaid Orders',backup=b)
finally: unlock(w.id)
