"""E2E-FIN-B13, 3: lines with a tax that were changed in the last three minutes get their Tax ids anew before the check.   fy_confirm3.py try | publish"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
import fy_b13 as T
W='6aed2a4a25c83a31540eb6aa'; LINES='6aaa2b50e54d2a34fa4e0221'; EV='6adac8304c214f5981c4d6c8'; EVN="Invoice Lines: keep the line's tax ids"; AFTER='6b2b8819fde3866cd80de478'; LIKE='Its lines with a tax'
N0,N1,N2='Three minutes ago','Its taxed lines changed since then','Each gets the tax ids of its present taxes'; OLD1='Its lines whose tax ids have not come yet'
label=f'v3 {T.now():%H%M}'; docs=[T.make('inv',label,1),T.make('inv',label,2)] if A[0]=='publish' else []; t0=time.time()
f=Flow(W,'E2E-FIN-B13','financey')
try:
    like=f.d(LIKE); lid=f.id(LIKE); cs=like['filters'][0]['conditions'][0]; assert [c['filedValue'] for c in cs]==['Invoice','Taxes']
    z=f.add(AFTER,FORMULA,N0,action='101'); f.set(z,{'actionId':'101','number':1,'execute':True,'formulaValue':'-3m','fieldValue':'','fieldNodeId':SYS,'fieldNodeType':100,'fieldNodeName':'System','fieldControlId':'nowTime','fieldControlName':'Current time','fieldAppType':100,'unit':1,'showFormat':'0'})
    a=f.add(z,MANY,N1,action='400',ws=LINES); two=json.loads(json.dumps(cs,ensure_ascii=False).replace(lid,a).replace(LIKE,N1))
    for c in two: c.update(nodeType=13,actionId='400')
    u=json.load(open(f'{FIX}/work/fy/utime_cond.json')); u=dict(u,nodeId=a,nodeName=N1,nodeType=13,actionId='400',conditionValues=[{'nodeId':z,'nodeName':N0,'nodeType':9,'appType':11,'actionId':'101','controlId':'date_fx_id','controlName':'Result','sourceType':0}])
    f.set(a,{'appId':LINES,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[two+[u]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'numberFieldValue':{'fieldValue':'200'}})
    b=f.add(a,SUB,N2,ws=LINES); f.set(b,{'appId':LINES,'appType':1,'selectNodeId':a,'executeType':1,'subProcessId':EV,'subProcessName':EVN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    d=f.d(a); assert d.get('execute') is True; say('conditions',[(c['filedValue'],c['conditionId'],[(v.get('nodeName'),v.get('controlName')) for v in c.get('conditionValues') or []]) for c in d['filters'][0]['conditions'][0]]); g=f.d(z); say('time step',{k:g.get(k) for k in('formulaValue','fieldNodeId','fieldControlId','unit','execute')}); e=f.d(b); assert e['subProcessId']==EV and e['nextExecute'] is True and e['selectNodeId']==a
    f._read(); at=[r['name'] for r in f.rows]; i=at.index(N0); say('place:',' > '.join(at[i-1:i+6])); D=f.diff(quiet=True); echo=[n for n in D if n not in(N0,N1,N2)]; say('differs:',sorted(D)); assert all(all(x.startswith('.batchNodes') for x in D[n]) for n in echo),{n:D[n][:3] for n in echo}; ok,tx=f.check(); say('valid',ok,'' if ok else tx[:400])
    if not ok or A[0]!='publish': f.drop(); raise SystemExit
    time.sleep(max(0,14-(time.time()-t0))); before=f.info['version']; f.publish([N0,N1,N2]+echo,'A tax that was changed on a line just before Confirm is booked as it now stands: taxed lines changed in the last three minutes get their Tax ids anew first')
except SystemExit: raise
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
T.press(T.INV,'Confirm',docs[0]); t=time.time(); r=None
while time.time()-t<60:
    time.sleep(2); r=T.look(docs[0])
    if T.right(r): break
if T.right(r): say(T.hms(),f'own invoice confirmed and booked {time.time()-t:.0f} s after the press:',{k:r[k] for k in('number','status','items','debit','total')})
else: say('NOT RIGHT, taking the version back:',r); undo(W,before,lane='financey',why='own test invoice was not confirmed'); raise SystemExit(1)
ls=T.linked(LINES,'Invoice',docs[1]); [T.upd(LINES,l['rowid'],{'Taxes':T.J['other']}) for l in ls]; time.sleep(.5); T.press(T.INV,'Confirm',docs[1]); t=time.time()
while time.time()-t<60 and T.look(docs[1])['status']!='Posted': time.sleep(2)
time.sleep(6); it=T.linked(T.JI,'Journal Entry',docs[1]); say('tax changed to 6% just before:',T.look(docs[1])['status'],[(T.val(T.JI,'Debit',i),T.val(T.JI,'Credit',i),T.val(T.JI,'Taxes',i) or T.val(T.JI,'Originator Tax',i)) for i in it])
