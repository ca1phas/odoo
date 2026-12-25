exec(open('w2_b7pick.py').read().split("hap=lambda")[0])
from fixlib import BRANCH
f=Flow('6ac62743c95312eaa177af95','WMS-B7','wms2')
try:
    cur=f.id('Current'); pc=f.id('Picked Count'); prev=[i for i in f.order if f.order.index(i)==f.order.index(pc)-1][0]; print('step before',f.nodes[prev])
    # the ticked operations of this transfer
    m=det('6ac628f6f43c1c6efbfc45cd',[r['id'] for r in rows('6ac628f6f43c1c6efbfc45cd') if r['name']=='Moves'][0],13); c0=copy.deepcopy(m['filters'][0]['conditions'][0][0])
    a=f.add(prev,MANY,'The operations that are ticked as picked',action='400',ws=SM)
    c0.update(nodeId=a,nodeName='The operations that are ticked as picked'); c0['conditionValues'][0].update(nodeId=cur,nodeName='Current',nodeType=7,actionId='406',controlId='rowid')
    tick=dict(copy.deepcopy(c0),filedId=MP,filedValue='Picked',filedTypeId=36,conditionId='29',conditionValues=[],advancedSetting=None,sourceType=0,enumDefault=0)
    f.set(a,{'filters':[{'spliceType':1,'conditions':[[c0,tick]]}],'appId':SM,'actionId':'400','executeType':2})
    b=f.add(a,SUB,'Their detailed lines are picked too',ws=SM)
    f.set(b,{'appId':SM,'selectNodeId':a,'executeType':1,'subProcessId':open('w2_child.id').read(),'nextExecute':True,'executeAllCount':50000})
    df=f.diff(quiet=True); print(df); assert df.get('New Package') in (None,['.batchNodes: 3 -> 4 entries'])
    f.show(); print(f.check())
    if '--go' in sys.argv:
        f.publish(['The operations that are ticked','Their detailed lines are picked','New Package'],'what is ticked as picked on an operation counts for its detailed lines before packing')
    else: print('NOT published yet'); 
except BaseException as e: print('ERR',repr(e)[:800]); f.drop()
