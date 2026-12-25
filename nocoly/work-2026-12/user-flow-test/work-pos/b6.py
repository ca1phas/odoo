import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b1110049f49f7a967839675','POS-B6','pos')
try:
    g=Flow('6b282ac3fde3866cd8a4f5cf','POS-B6','pos'); up=g.d('Terminal Closed, no session'); sr=g.d('The terminal of its POS configuration'); g.drop()
    st=f.id('Trigger by button'); N='The terminal of its shop is Closed, no session'
    flt=copy.deepcopy(sr['filters']); k=flt[0]['conditions'][0][0]
    a=f.add('The shop this session is current on',SEARCH,N,action='421',ws=ws_id('POS System'))
    k['nodeId']=a; k['nodeName']=N; k['actionId']='421'; v=k['conditionValues'][0]; v['nodeId']=st; v['nodeName']='Trigger by button'
    # the button's record keeps its shop until the session is removed
    f.set(a,{'appId':ws_id('POS System'),'actionId':'421','executeType':2,'filters':flt,'fields':up['fields']})
    f.show(); d=f.d(a); print(d.get('actionId'),d.get('executeType'),[(x['fieldId'],x.get('fieldValue'),x.get('isClear')) for x in d['fields']],json.dumps(d['filters'][0]['conditions'][0][0]['conditionValues'])[:300]); print(f.check()[1][:120]); print(list(f.diff(True)))
    if '--go' in sys.argv: f.publish([N],'Cancel Session also puts the terminal of the shop back to Closed')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:800]); f.drop()
