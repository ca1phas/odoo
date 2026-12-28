import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
J=json.load(open(f'{FIX}/work/fy/newsub.json')); W2='The payment, if it is still cancelled'; LINK='6ab65000e43d174ab36df73e'
f=Flow(J['id'],'E2E-FIN-B11','financey')
try:
    b=f.id(W2); yes=[r['id'] for r in f.rows if r['type']==PATH and r['name']=='Yes'][0]; q=[r['id'] for r in f.rows if r['type']==BRANCH][0]
    f.set(yes,{'name':'Yes, and it still names a document','conditions':[[cond(b,W2,SEARCH,'406','rowid','Record ID',2,'7'),dict(cond(b,W2,SEARCH,'406',LINK,'Invoices',29,'7',en=2),sourceType=2)]]})
    f._read(); say(json.dumps([{k:c.get(k) for k in('nodeName','filedValue','conditionId','filedTypeId','enumDefault','sourceType')} for c in f.d(yes)['conditions'][0]],ensure_ascii=False)); ok,t=f.check(); say('valid',ok,'' if ok else t[:500])
    J['version']=f.publish(['Yes'],'Only a payment that still names a document is worked on (a search with an empty value fails)'); json.dump(J,open(f'{FIX}/work/fy/newsub.json','w'))
except BaseException as e:
    import traceback; traceback.print_exc(limit=3)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
