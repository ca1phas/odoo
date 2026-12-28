"""worst case on purpose: both workflows at work on one order. Waits for the order's confirmation, asks for a look at its lines at once, and takes the mark off so that the follower does not leave the order alone"""
from q import *; import time
from hap_cli.core import record as R
D=lambda: json.load(open('state.json')); MK=json.load(open('ids.json'))['mark']; CHECK='6b10b5bb7b41a95eb71fd7c5'; t0=time.time()
while time.time()-t0<240 and not D().get('order5'): time.sleep(1)
o=D()['order5']
def row():
    d=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ORDERS,'rowId':o,'getType':1,'appId':'6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9','getTemplate':False}); return json.loads(d.get('data',d)['rowData'])
def put(cid,v,trig): return R.update_record(s,ORDERS,o,[{'controlId':cid,'type':2,'value':v}],trigger_workflow=trig,check_rules=False,app_id='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9')
asked=False
while time.time()-t0<330:
    r=row()
    if not asked and 'df9b6145' in str(r.get('6ab0a847e54d2a34fa4e7b96')): put(CHECK,'race '+str(int(time.time())),True); asked=True; print('asked',time.strftime('%T'),flush=True)
    if asked and r.get(MK): put(MK,'',True); print('mark taken off',time.strftime('%T'),repr(row().get(MK)),flush=True); break
    time.sleep(.4)
