"""E2E-FIN-B11: before the documents are taken off a cancelled payment, the claims (Expenses) it paid follow once more.   fy_newsub2.py try|publish"""
import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
from fixlib import _clean
J=json.load(open(f'{FIX}/work/fy/newsub.json')); EXP='6b20b4bb050e3b2a11d0f8e8'; O='6b20c01ca7d279fdd1c72b68'; od=json.load(open(f'{FIX}/work/fy/{O}/all.json')); OS,OM,OX='6b20c01ba7d279fdd1c72b64','6b20c035a7d279fdd1c73137','6b20c035a7d279fdd1c73138'
f=Flow(J['id'],'E2E-FIN-B11','financey')
try:
    st,sn=f.rows[0]['id'],f.rows[0]['name']; g=next(r for r in f.rows if r['type']==BRANCH); yes=[r['id'] for r in f.rows if r['type']==PATH and r['name']=='Yes'][0]
    N1,N2='The expenses it paid','Each expense follows its journal entry once more'
    m=_clean(copy.deepcopy(od['det'][OM])); a=f.add(yes,MANY,N1,action='400',ws=EXP); fl=json.loads(json.dumps(m['filters'],ensure_ascii=False).replace(OM,a).replace(m['name'],N1).replace(OS,st).replace('发起节点',sn))
    f.set(a,{'appId':EXP,'appType':1,'actionId':'400','executeType':m.get('executeType') or 2,'filters':fl,'sorts':m.get('sorts') or [],'numberFieldValue':m.get('numberFieldValue') or {}})
    x=_clean(copy.deepcopy(od['det'][OX])); b=f.add(a,SUB,N2,ws=EXP); f.set(b,{'appId':EXP,'appType':1,'selectNodeId':a,'executeType':x['executeType'],'subProcessId':x['subProcessId'],'subProcessName':x['subProcessName'],'nextExecute':True,'fields':[],'executeAllCount':50000})
    f._read(); f.show(); say(json.dumps([{k:v for k,v in c.items() if k in('filedValue','conditionId','filedTypeId','enumDefault','sourceType')}|{'from':[(v.get('nodeName'),v.get('controlName')) for v in c['conditionValues']]} for c in f.d(a)['filters'][0]['conditions'][0]],ensure_ascii=False)); ok,t=f.check(); say('valid',ok,'' if ok else t[:500])
    if ok and sys.argv[1]=='publish': J['version']=f.publish([N1,N2],'Before the documents are taken off a cancelled payment the expenses it paid follow their journal entry once more'); json.dump(J,open(f'{FIX}/work/fy/newsub.json','w'))
    else: f.drop()
except BaseException as e:
    import traceback; traceback.print_exc(limit=3)
    try: f.drop()
    except Exception as q: say('drop',repr(q)[:200])
    raise SystemExit(1)
