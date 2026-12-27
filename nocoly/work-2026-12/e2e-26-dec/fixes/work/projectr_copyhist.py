"""a copied vehicle: its first driver is not written to the driver history (the copy has none)   try | set"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft']
from fixlib import *
W='6b2039c8a7d279fdd1c029de'; own=json.load(open(f'{FIX}/work/projectr_copies.json'))['Vehicles']['own']; ASK='Is it a copy that still has the driver of the first one?'; NO='No: it is its own vehicle'; YES='Yes: the driver is taken off again'; MARK='Its own record (Service)'
f=Flow(W,'COPIED-VEHICLE',lane='projectr')
try:
    st=f.rows[0]; assert st['type']==START and not any(r['name']==ASK for r in f.rows); old=list(f.nodes); f.add(st['id'],BRANCH,ASK,None,extra={'gatewayType':2,'moveType':1})
    p=[r['id'] for r in f.rows if r['id'] not in old and r['type']==PATH]; g=[r['id'] for r in f.rows if r['id'] not in old and r['type']==BRANCH]; assert len(p)==2 and len(g)==1
    order=[r['id'] for r in f.rows]; first=order.index(old[1]); a=[x for x in p if order.index(x)<first][-1]; z=[x for x in p if x!=a][0]
    c=lambda cid,vals=():{'nodeId':st['id'],'nodeName':st['name'],'nodeType':0,'appType':1,'actionId':'','filedId':own,'filedValue':MARK,'sourceType':0,'filedTypeId':2,'enumDefault':2,'conditionId':cid,'conditionValues':list(vals)}
    con=[[c('8')],[c('1',[{'nodeId':st['id'],'nodeName':st['name'],'nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0}])]]
    f.set(a,dict(name=NO,conditions=con,operateCondition=con)); f.set(z,dict(name=YES)); f._read(); order=[r['id'] for r in f.rows]; inside=order[order.index(a)+1:order.index(z)] if order.index(z)>order.index(a) else order[order.index(a)+1:]
    stray=[f.nodes[i]['name'] for i in old[1:] if i not in inside]
    if stray or set(old)-set(order): raise Stop(f'outside the path: {stray}')
    f.show()
    if 'set' in sys.argv: f.publish([ASK,NO,YES],"The driver a copy brings along is not written to the driver history")
    else: f.diff(quiet=True); f.drop()
except BaseException as e: say('STOPPED',(str(e) or repr(e))[:600]); f.drop(); raise SystemExit(1)
