import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *
J=json.load(open(f'{FIX}/work/fy/newsub.json')); N='The expenses it paid'
f=Flow(J['id'],'E2E-FIN-B11','financey')
try:
    f.set(N,lambda d:d.update(execute=True,numberFieldValue={**(d.get('numberFieldValue') or {}),'fieldValue':'100'})); d=f.d(N); assert d.get('execute') is True and d['filters'][0]['conditions'][0][0]['conditionId']=='33',d
    J['version']=f.publish([N],'Goes on when the payment paid no expense (before it would have stopped, and the documents would have stayed on the payment)'); json.dump(J,open(f'{FIX}/work/fy/newsub.json','w'))
except BaseException as e:
    import traceback; traceback.print_exc(limit=2)
    try: f.drop()
    except Exception as x: say('drop',repr(x)[:200])
    raise SystemExit(1)
