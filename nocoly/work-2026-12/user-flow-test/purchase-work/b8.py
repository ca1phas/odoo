import sys; sys.path.insert(0,'.')
from fixlib import *
def go(wid,fn,names,what):
    f=Flow(wid,'WMSB-B8','purchase')
    try: fn(f); f.publish(names,what)
    except Exception as e: print('ERR',type(e).__name__,e); f.drop()
def a(f):
    def ch(d):
        src=next(x for x in d['fields'] if x['fieldId']=='6ac327555e337edf2bf1bf70'); t=next(x for x in d['fields'] if x['fieldId']=='6ac327555e337edf2bf1bf52')
        for k in ('nodeId','nodeAppId','nodeName','nodeTypeId','nodeActionId','sureNodeId','nodeAppType','sourceType','fieldValueType'): t[k]=src.get(k)
        t.update(fieldValueId='6b221f01050e3b2a11d20ffb',fieldValueName='Reordering Rule',sourceType=33)
    ids=[i for i,r in f.nodes.items() if r['name'].startswith('Add the stock move')]
    for i in ids: f.set(i,ch); print([ {k:v for k,v in x.items() if v} for x in f.det[i]['fields'] if x['fieldId']=='6ac327555e337edf2bf1bf52'])
go('6b1fcb3c7550ca82e61c1d24',a,['Add the stock move'],'the operation takes the reordering rule of the purchase line itself; a line without a rule gives an operation without one')
def b(f):
    c=next(x for x in f.d('Assigned, but goods are still missing')['filters'][0]['conditions'][0] if x['filedId'].endswith('bf62'))
    me=f.id('The goods ordered for them are here'); o=f.id('Assigned, but goods are still missing')
    c=json.loads(json.dumps(c).replace(o,me).replace('Assigned, but goods are still missing','The goods ordered for them are here'))
    f.set(me,lambda d:d['filters'][0]['conditions'][0].append(c))
go('6b2b35e7e4b29d3f7d1587d0',b,['The goods ordered for them are here'],'goods that arrive free only operations that wait for the same product')
