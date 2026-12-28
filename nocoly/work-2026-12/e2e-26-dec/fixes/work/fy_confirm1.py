"""E2E-FIN-B13, 1: Confirm one document gives lines that have a tax but no Tax ids their Tax ids first.   fy_confirm1.py try | publish"""
import sys; A=sys.argv[1:]; sys.argv=['x']; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
import fy_b13 as T
W='6aed2a4a25c83a31540eb6aa'; LINES='6aaa2b50e54d2a34fa4e0221'; EV='6adac8304c214f5981c4d6c8'; EVN="Invoice Lines: keep the line's tax ids"; AFTER='6b2b8819fde3866cd80de478'; LIKE='Its lines with a tax'
N1,N2='Its lines whose tax ids have not come yet','Each gets its tax ids first'
assert wf_info(EV)['on'] and wf_info(EV)['name']==EVN
doc=T.make('inv','version test',1) if A[0]=='publish' else None; t0=time.time()
f=Flow(W,'E2E-FIN-B13','financey')
try:
    like=f.d(LIKE); lid=f.id(LIKE); cs=like['filters'][0]['conditions'][0]; assert [c['filedValue'] for c in cs]==['Invoice','Taxes'] and cs[1]['conditionId']=='7'
    a=f.add(AFTER,MANY,N1,action='400',ws=LINES); two=json.loads(json.dumps(cs,ensure_ascii=False).replace(lid,a).replace(LIKE,N1))
    for c in two: c.update(nodeType=13,actionId='400')
    three=copy.deepcopy(two[1]); three.update(filedId='6adac3cccf181d9d8633bc5d',filedValue='Tax ids',filedTypeId=2,enumDefault=2,sourceType=0,conditionId='8',conditionValues=[])
    f.set(a,{'appId':LINES,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[two+[three]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'numberFieldValue':{'fieldValue':'200'}})
    b=f.add(a,SUB,N2,ws=LINES); f.set(b,{'appId':LINES,'appType':1,'selectNodeId':a,'executeType':1,'subProcessId':EV,'subProcessName':EVN,'nextExecute':True,'fields':[],'executeAllCount':50000})
    d=f.d(a); assert d.get('execute') is True,'it would stop when nothing is found'; say('conditions',[(c['filedValue'],c['conditionId'],[v.get('controlName') for v in c.get('conditionValues') or []]) for c in d['filters'][0]['conditions'][0]],'number',d['numberFieldValue'].get('fieldValue')); e=f.d(b); assert e['subProcessId']==EV and e['nextExecute'] is True and e['selectNodeId']==a
    f._read(); at=[r['name'] for r in f.rows]; i=at.index(N1); say('place:',at[i-1],'>',at[i],'>',at[i+1],'>',at[i+2]); D=f.diff(quiet=True); say('differs:',sorted(D)); echo=[n for n,k in D.items() if n not in(N1,N2)]; assert all(all(x.startswith('.batchNodes') for x in D[n]) for n in echo),{n:D[n][:3] for n in echo}; ok,tx=f.check(); say('valid',ok,'' if ok else tx[:400])
    if not ok or A[0]!='publish': f.drop(); raise SystemExit
    time.sleep(max(0,20-(time.time()-t0))); before=f.info['version']; f.publish([N1,N2]+echo,'Before a document is checked and numbered, its lines that have a tax but no Tax ids yet get them (by the same workflow that does it for a line); Confirm waits for that')
except SystemExit: raise
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
T.press(T.INV,'Confirm',doc); t=time.time(); r=None
while time.time()-t<45:
    time.sleep(2); r=T.look(doc)
    if T.right(r): break
if T.right(r): say(T.hms(),f'own invoice confirmed and booked {time.time()-t:.0f} s after the press:',{k:r[k] for k in('number','status','items','debit','total')})
else: say('NOT RIGHT, taking the version back:',r); undo(W,before,lane='financey',why='own test invoice was not confirmed'); raise SystemExit(1)
