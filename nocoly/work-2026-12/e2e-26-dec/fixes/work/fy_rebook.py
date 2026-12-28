"""posted test documents without an entry: Reset to Draft, Confirm.   fy_rebook.py <record> …"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fy_b13 import *
def rev(x):
    r=sids(INV,'Reversal of',x); 
    if not r: return ''
    y=one(INV,r[0]); return f"reverses {val(INV,'Number',y)}: {val(INV,'Payment Status',y)}, due {val(INV,'Amount Due',y)}"
def go(d):
    x=one(INV,d); assert 'TEST' in val(INV,'Customer / Vendor',x) and val(INV,'Status',x)=='Posted' and not linked(JI,'Journal Entry',d); b=(look(d)['number'],rev(x)); press(INV,'Reset to Draft',d); t=time.time()
    while time.time()-t<60 and val(INV,'Status',one(INV,d))!='Draft': time.sleep(1.5)
    time.sleep(2); press(INV,'Confirm',d); t=time.time()
    while time.time()-t<100 and not right(look(d)): time.sleep(3)
    time.sleep(14); r=look(d); return ('RIGHT' if right(r) else 'WRONG'),b,{k:r[k] for k in('number','status','items','debit','total','due','pay','why')},rev(one(INV,d))
with cf.ThreadPoolExecutor(5) as ex: [print(x) for x in ex.map(go,A)]
