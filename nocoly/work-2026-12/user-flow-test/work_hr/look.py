import sys; sys.path.insert(0,'.')
from fixlib import *
for ws in sys.argv[1:]:
    w=Sheet(ws)
    print('##',ws,w.id)
    r=w.rules()
    for x in r: print(' RULE',x['ruleId'],x['name'],'type',x.get('type'),'check',x.get('checkType'),'dis',x.get('disabled'),[i['type'] for i in x['ruleItems']])
    for v in w.views(): print(' VIEW',v['viewId'],v['name'])
