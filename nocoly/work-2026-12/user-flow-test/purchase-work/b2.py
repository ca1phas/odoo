import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib as F
exec(open('purchase-work/b2r.py').read().split("r,d=det(")[0].split('import fixlib as F')[1])
W='6b283752becccd95cfd2b1ac'; UP='6b2875b4ffa867db91d3415e'
rc,code=det(UP,'The location and the ones above it'); rn,near=det(UP,'The nearest stock rule for its route')
f=Flow(W,'WMSB-B2','purchase')
try:
    loc=f.id('Its location'); path='6ac322a50e590eb436fe2d77'
    src=base64.b64decode(code['code']).decode() if not code['code'].startswith('//') else code['code']
    n=f.add('The category to look in',CODE,'The location and the ones above it',None,action='102')
    cfg={k:v for k,v in code.items() if k in ('actionId','maxRetries','version','inputDatas','testMap')}
    ow=cfg['inputDatas'][0]; cfg['inputDatas']=[dict(ow,value=f'${loc}-{path}$')]; cfg['code']=src; cfg['testMap']={'path':'WH/Stock/Shelf 1'}
    f.set(n,cfg)
    r=F._fn.test_code(s,W,n,f.code(n),[{'name':'path','value':'WH/Stock/Shelf 1'}],action_id='102'); print('test',json.dumps(r)[:300])
    f._read()
    pc=next(c for c in near['filters'][0]['conditions'][0] if c['filedId']=='6b2876ad60452c88e554814e')
    for name in ('The stock rules into this location','The stock rule that buys into its location','The stock rule that manufactures into its location'):
        i=f.id(name); d=f.d(i); base=d['filters'][0]; blocks=[]
        for k in range(4):
            g=[]
            for c in base['conditions'][0]:
                if c['filedId']=='6ac327670e590eb436fe2fe4':
                    o=c; c=copy.deepcopy(pc); c.update(nodeId=i,nodeName=name,nodeType=o['nodeType'],actionId=o['actionId']); v=c['conditionValues'][0]; v.update(nodeId=n,controlId=f'c{k}',controlName=f'c{k}')
                g.append(copy.deepcopy(c))
            blocks.append(dict(base,spliceType=2,conditions=[g]))
        keep=[x for x in (d.get('sorts') or [])]
        def ch(z): z['filters']=blocks; z['sorts']=[dict(controlId='6b2876ad60452c88e554814e',controlType=2,isAsc=False)]+keep
        f.set(i,ch)
    print(f.check()[1][:300])
    if len(sys.argv)>1: f.publish(['The location and the ones above it','The stock rules into this location','The stock rule that buys into its location','The stock rule that manufactures into its location'],'a reordering rule with no route also looks at the stock rules of the locations above its own, nearest first')
    else: f.drop()
except Exception as e: print('ERR',type(e).__name__,e); f.drop()
