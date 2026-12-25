from lib import *
from lib import _wf,_fn
F=json.load(open('lb/turn.json')); L=F['body']; b=mk(L); n=F['b3']
b.set(n,lambda d:[x.update(spliceType=2) for x in d['filters']])
print([x['spliceType'] for x in b.det[n]['filters']]); r=_wf.publish(s,L,True); print(r.get('isPublish'))
