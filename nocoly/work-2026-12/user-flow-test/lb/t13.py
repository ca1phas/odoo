from lib import *
from lib import _wf,_fn
F=json.load(open('lb/turn.json')); L=F['body']; b=mk(L); w=F['b4']
code="""// Two reservations may have found the transfer free at the same moment. The last one to write has the turn: wait until every write is in, then look.
// The same pause lies between two looks while another reservation is at work.
var i=Number(input.round)||1;
await new Promise(function(r){setTimeout(r,i<9?1200:i<20?2500:5000);});
output={ok:'1'};"""
b.set(w,{'code':code}); print(str(_fn.test_code(s,L,w,code,[{'name':'round','value':'1','type':2}],action_id='102'))[:60])
r=_wf.publish(s,L,True); print(r.get('isPublish'),r.get('processWarnings')); print(wf_info(L)); print(wf_info(F['turn']))
