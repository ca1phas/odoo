import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import flow_node as fn
LINE='6ac323960e590eb436fe2dd9'
f=Flow('6b2a0235ffa867db911675d4','MRP-B22','mrp')
def put(f,after,name,inputs,test,code):
    n=f.add(after,CODE,name,action='102'); 
    def ch(d): d['code']=code; d['inputDatas']=[{'name':k,'value':v} for k,v in inputs]; d['maxRetries']=1
    f.set(n,ch)
    r=fn.test_code(s,f.wid,n,code,[{'name':k,'value':test[k]} for k,_ in inputs],action_id='102'); print('TEST',json.dumps(r,ensure_ascii=False)[:1200]); return n
try:
    st='6b2a0235ffa867db911675d6'
    q=f.add('Its stock move (Draft)',MANY,'The lots that went through it',action='400',ws=LINE)
    cond=lambda fid,ft,cid,vals:{'nodeId':q,'filedId':fid,'filedTypeId':ft,'conditionId':cid,'conditionValues':vals,'enumDefault':0}
    f.set(q,{'filters':[{'spliceType':2,'conditions':[[cond('6ac327555e337edf2bf1bfac',29,'9',[{'nodeId':st,'controlId':'rowid'}]),cond('6ac327555e337edf2bf1bfaa',29,'31',[])]]}],'sorts':[{'controlId':'ctime','isAsc':True}]})
    c=put(f,q,'How much of each lot comes back',[('lot',f'${q}-6ac327555e337edf2bf1bfaa$'),('qty',f'${q}-6ac3239c0e590eb436fe2de4$'),('unit',f'${q}-6ac327555e337edf2bf1bfba$'),('share','$6038a1cbf18158039fb40e68-e2f01a000000000000000002$')],
       {'lot':'["aaaaaaaa-1111-4111-8111-111111111111","bbbbbbbb-1111-4111-8111-111111111111"]','qty':'["2","3"]','unit':'["cccccccc-1111-4111-8111-111111111111","cccccccc-1111-4111-8111-111111111111"]','share':'0.5'},open('tmp-mrp/lots_code.js').read())
    m=f.add(c,MANY,'The lots that come back',action='404',ws='')
    f.set(m,{'appId':f'{f.wid}_{c}','appType':12,'selectNodeId':c,'actionId':'404'})
    a=f.add(m,ACTION,'Their detailed operations',action='1',ws=LINE)
    d=fn.get_node_detail(s,f.wid,a,ACTION); d=d.get('data',d); print('KEYS',[ (k,str(v)[:200]) for k,v in d.items() if k in('selectNodeId','flowNodeAppDtos','appId')])
    d=fn.get_node_detail(s,f.wid,m,MANY); d=d.get('data',d); print('404',json.dumps({k:v for k,v in d.items() if k not in('appList',) and v},ensure_ascii=False)[:1500])
    f.show(); print('IDS',q,c,m,a)
    json.dump(dict(q=q,c=c,m=m,a=a,st=st),open('tmp-mrp/b22.json','w'))
except Exception as e: print('ERR',repr(e)[:900])
f.drop()
