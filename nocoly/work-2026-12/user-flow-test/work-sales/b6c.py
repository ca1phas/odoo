import sys; sys.path.insert(0,'.')
from fixlib import *
W='6b2ba3e1ffa867db912a63af'; CK='6b2ba3f2fde3866cd8360808'
f=Flow(W,'SALES-B6','sales')
try:
    n=f.id('Is it priced now?')
    def sw(d):
        x=json.loads(json.dumps(d['conditions'])); y=json.loads(json.dumps(x).replace(n,CK).replace('Is it priced now?','Has the price list been applied?')); d['conditions']=x+y; d['operateCondition']=x+y
    f.set('6b2ba3f4becccd95cf461cd1',sw)
    print([[ (f.nodes[x['nodeId']]['name'],x['conditionId'],x['conditionValues'][0]['value']) for x in g] for g in f.d('6b2ba3f4becccd95cf461cd1')['conditions']])
    f.publish(['Yes'],'a line that was priced at the first look counts as priced, also when it is priced once more in the same second')
except Exception as e: print('ERR',repr(e)[:600]); f.drop(); raise
