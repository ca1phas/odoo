from fixlib import *
import fixlib; _fn=fixlib._fn
W='6b200c3e7550ca82e61f0a0a'; MO='6b200bba6833155b66a63a2e'; BOM='6b200b77050e3b2a11d0d347'
f=Flow(W,'MRP-B18','mrp')
try:
    st='6b200c3e7550ca82e61f0a05'; pr='6b200c4b7550ca82e61f0a52'; tp='6b2011589f49f7a967fdb1b6'; fb='6b200c4b7550ca82e61f0a53'; br='6b200c4b7550ca82e61f0a54'; no='6b200c4b7550ca82e61f0a5e'; ye='6b200c4b7550ca82e61f0a5c'
    B='6b200bba6833155b66a63a3c'
    def s0(d):
        g=[c for c in d['operateCondition'][0] if c['filedValue']=='Product']; e=copy.deepcopy(g[0])
        e.update(filedId='6b200bba6833155b66a63a39',filedValue='State',filedTypeId=11,conditionId='9',advancedSetting=None,sourceType=0,conditionValues=[{'value':{'key':'4dfdd124-39de-4fa5-b94b-d7c1090db781','value':'Draft'}}])
        d['operateCondition'].append([copy.deepcopy(g[0]),e])
    f.set(st,s0)
    now_=f.add(tp,ACTION,'The bill it has now',action='20',ws=MO)
    f.set(now_,{'appId':MO,'appType':1,'actionId':'20','selectNodeId':st,'fields':[{'fieldId':B,'type':29,'enumDefault':1}]})
    nd=f.d(now_); print(json.dumps({k:nd.get(k) for k in('selectNodeId','actionId','appId')}), [x['fieldId'] for x in nd['fields']])
    fixlib._fn.add_node(s,W,PATH,br,name=''); f._read()
    ids=f.raw['flowNodeMap'][br]['flowIds']; new=[i for i in ids if i not in(ye,no)][0]
    P='6b200b777b41a95eb722be1b'; V='6b200b777b41a95eb722be1d'
    def c(node,name,nt,act,fid,fn,ft,cid,val=None):
        x={'nodeId':node,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':fn,'filedTypeId':ft,'enumDefault':1 if ft==29 else 0,'conditionId':cid,'conditionValues':[]}
        if val: x['conditionValues']=[{'nodeId':val[0],'nodeName':val[1],'nodeType':7,'appType':1,'actionId':'406','controlId':'rowid','controlName':'Record ID','sourceType':0}]
        return x
    N=lambda *a: c(now_,'The bill it has now',6,'20',*a)
    found=lambda cid: c(fb,'Its first active bill of materials',7,'406','rowid','Record ID',2,cid)
    has=lambda cid: N('rowid','Record ID',2,cid)
    other=N(P,'Product',29,'34',(tp,'Its product template')); vs=N(V,'Product Variant',29,'31'); vo=N(V,'Product Variant',29,'34',(pr,'The product'))
    y=[[found('7'),has('8')],[found('7'),has('7'),other],[found('7'),has('7'),vs,vo]]
    n=[[found('8'),has('7'),other],[found('8'),has('7'),vs,vo]]
    def e(nm,g):
        def h(d): d.update(name=nm,operateCondition=copy.deepcopy(g),conditions=copy.deepcopy(g))
        return h
    f.set(ye,e('Yes, and the order has none that fits',y)); f.set(no,e('No, and the one it has is for another product',n))
    cl=f.add(no,ACTION,'Empty the bill of materials',action='2',ws=MO)
    fld=copy.deepcopy(f.d('Set the bill of materials')['fields'][0]); fld.update(nodeId='',nodeAppId='',fieldValueId='',nodeName='',fieldValueName='',nodeTypeId=0,nodeActionId='',nodeAppType=0,isClear=True)
    f.set(cl,{'appId':MO,'appType':1,'actionId':'2','selectNodeId':st,'fields':[fld]})
    f.set(new,lambda d:d.update(name='Its bill stays'))
    for i in(ye,no,new):
        d=f.d(i); print(d.get('name') or f.nodes[i]['name'],[[(q['nodeName'][:14],q['filedValue'],q['conditionId'],[v.get('nodeName') for v in q['conditionValues']]) for q in g] for g in d.get('operateCondition') or d.get('conditions') or []])
    f.show(); print(f.d(cl)['fields'][0].get('isClear'))
    f.publish(['The product is set','The bill it has now','Has it one?','Yes','No,','No','Empty the bill','Its bill stays'],'a draft order whose product is changed looks for the bill again when the one it has belongs to another product or variant')
except BaseException: f.drop(); raise
