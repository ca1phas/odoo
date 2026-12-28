"""E2E-FIN-B11, second way: only the wait is moved out; a last look of its own at the end of the main workflow.   fy_main3.py main|again try|publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
from salesr_lib import _fn
PAY='6ab64ff1e43d174ab36df730'; INV='6aa90facf363582dd37a62f7'; J=json.load(open(f'{FIX}/work/fy/newsub.json')); SUBN='Invoicing Sub - A cancelled payment names no document any more'
which,what=sys.argv[1:3]
if which=='main':
    W='6ac47926a7d6780599905412'; ENDE='6b2d9bcabecccd95cf7de730'; AGAIN='6b2d9bd0ffa867db912ed45a'; ASIT='6b1613b0406cffbe8ad9cac8'; DOCS='6b1613ca7550ca82e6f370f3'; MATCH='6b2d9eb4fde3866cd87c88a2'; ENDP='6b2d9bcabecccd95cf7de6ad'
    PLACES=[('6b2c8b61becccd95cf18da0d','It names no document any more, once its expenses have followed',['6b2c8b69e4b29d3f7d2004e8','6b2c8b67ffa867db91c5ea6c','6b2c8b65ffa867db91c5e14f','6b2c8b63becccd95cf18ecfa']),
            ('6b2d9eb8fde3866cd87caa2d','It names no document any more, once its expenses have followed (booked again)',['6b2d9ec1e4b29d3f7d8d0404','6b2d9ebef628c04aa3a22c30','6b2d9ebcfde3866cd87cbcb1','6b2d9ebbfde3866cd87cb809'])]
else:
    W='6b2dbc23fde3866cd887f711'
    PLACES=[('6b2dbc37fde3866cd8880fd3','It names no document any more, once its expenses have followed (booked again)',['6b2dbc3ce4b29d3f7d9b8589','6b2dbc3bfde3866cd888152c','6b2dbc39e4b29d3f7d9b7d0d','6b2dbc39fde3866cd88811b1'])]
f=Flow(W,'E2E-FIN-B11','financey')
try:
    names=[]; st=f.rows[0]['id']; sn=f.rows[0]['name']
    for path,name,gone in PLACES:
        names+=[f.nodes[g]['name'] for g in gone]+list(gone)
        y=f.add(path,SUB,name,ws=PAY); f.set(y,{'appId':PAY,'appType':1,'selectNodeId':st,'executeType':2,'subProcessId':J['id'],'subProcessName':SUBN,'nextExecute':False,'fields':[],'executeAllCount':50000}); names.append(name)
        d=f.d(y); assert d.get('subProcessId')==J['id'] and not d.get('nextExecute'),d
        for g in gone: f.remove(g,replaced=True)
    if which=='main':
        L1,L2,Q='The payment, if it is confirmed now','Its journal entry, at the very end','Has it lost its entry, though it is confirmed again?'; B,E2,M='Book it anew','Its new journal entry','Match each document it pays with its new entry'
        # the payment, only if its status is Paid (the same condition as in the number branch, on this step)
        paid=copy.deepcopy(f.d('6ac4792ec95312eaa154e31f')['conditions'][0][0]); assert paid['conditionValues'][0]['value']['value']=='Paid'
        endp=f.d(ENDP)['filters'][0]['conditions'][0]; assert len(endp)==1
        a=f.add(AGAIN,SEARCH,L1,action='406',ws=PAY)
        c1=json.loads(json.dumps(endp[0],ensure_ascii=False).replace(ENDP,a).replace(f.nodes[ENDP]['name'],L1)); c2=dict(paid,nodeId=a,nodeName=L1,nodeType=7,actionId='406')
        f.set(a,{'appId':PAY,'appType':1,'actionId':'406','executeType':2,'sorts':f.d(ENDP)['sorts'],'filters':[{'spliceType':1,'conditions':[[c1,c2]]}]})
        def entry(after,name):
            s0=f.d(ENDE); x=f.add(after,SEARCH,name,action='406',ws=INV); fl=json.loads(json.dumps(s0['filters'],ensure_ascii=False).replace(ENDE,x).replace(f.nodes[ENDE]['name'],name)); f.set(x,{'appId':INV,'appType':1,'actionId':'406','executeType':2,'sorts':s0['sorts'],'filters':fl}); return x
        b=entry(a,L2)
        q,p=branch(f,b,Q,[('Yes: it was cancelled, reset and confirmed while this run was at work',[[cond(a,L1,SEARCH,'406','rowid','Record ID',2,'7'),cond(b,L2,SEARCH,'406','rowid','Record ID',2,'8'),cond(ASIT,f.nodes[ASIT]['name'],SEARCH,'406','rowid','Record ID',2,'7')]]),('No: all is right',None)])
        c=f.add(p[0],SUB,B,ws=PAY); bk=f.d('6b2d9bd2f628c04aa39fb0ed'); f.set(c,{'appId':PAY,'appType':1,'selectNodeId':st,'executeType':2,'subProcessId':bk['subProcessId'],'subProcessName':bk['subProcessName'],'nextExecute':True,'fields':[],'executeAllCount':50000})
        d=entry(c,E2)
        mt=f.d(MATCH); e=f.add(d,SUB,M,ws=INV); fd=json.loads(json.dumps(mt['fields'],ensure_ascii=False).replace(ENDE,d)); f.set(e,{'appId':INV,'appType':1,'selectNodeId':DOCS,'executeType':2,'subProcessId':mt['subProcessId'],'subProcessName':mt['subProcessName'],'nextExecute':True,'fields':fd,'subProcessVariables':mt.get('subProcessVariables') or [],'executeAllCount':50000})
        names+=[L1,L2,Q,B,E2,M,'Yes: it was','No: all is right']
    names+=['Yes','No']; f._read(); say(''); f.show(); D=f.diff(quiet=True); say('differs:',json.dumps({k:v[:2] for k,v in D.items()},ensure_ascii=False)[:1800]); ok,t=f.check(); say('valid',ok,'' if ok else t[:600])
    if ok and what=='publish': f.publish(names,'The two minutes for the expenses are waited in a sub-process of its own, so the payment is looked at again at once'+('; a payment cancelled, reset and confirmed again while a run was at work gets its entry back' if which=='main' else ''))
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=3)
    try: f.drop()
    except Exception as q: say('drop',repr(q)[:200])
    raise SystemExit(1)
