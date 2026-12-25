from fixlib import *
import sys
i=sys.argv[1]; f=Flow(i,'PURCHASE-B9','purchase')
def cl(o):
    if isinstance(o,dict): return {k:cl(v) for k,v in o.items() if v not in (None,'',[],{},False) and k not in('icon','iconColor','iconUrl','controls','appList','flowNodeList','flowNodeMap','controlsList','enumDefault','sourceEntityName','appName','desc','alias','options')}
    if isinstance(o,list): return [cl(x) for x in o]
    return o
try:
    for n in sys.argv[2:]:
        d=f.d(n); print('=====',n)
        if d.get('code'):
            c=d.pop('code'); print(f.code(n)); print('INPUT', json.dumps(cl(d.get('inputDatas')),ensure_ascii=False)[:2500])
        else: print(json.dumps(cl(d),ensure_ascii=False)[:2600])
finally: unlock(i)
