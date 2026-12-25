from m2_g3a import *
import r5_new as N
from r5_new import cond,ref,mk,search,finish
from fixlib import _wf,_fn
N.LANE='mrp2'; W='6b2e3bf9e4b29d3f7df53cd8'; keep('B8',{'wid':W}); M=ws_id('Manufacturing Orders'); C='6b2b281ebb0a1fd6d9c2763d'
lock(W,'MRP-B8','mrp2'); f=mk(W,'MRP-B8'); assert len(f.nodes)==1; st=next(iter(f.nodes))
try:
    q=search(f,st,'The order',M,[('rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')])])
    f.set(q,lambda d:d['filters'][0]['conditions'][0][0]['conditionValues'][0].update(appType=8))
    ctl={c['controlId']:c for c in Sheet('Manufacturing Orders').controls}; cc={c['controlId']:c for c in Sheet(C).controls}
    def v(fid,src,sname,ws,styp,act,c): return {'fieldId':fid,'type':c[fid]['type'],'enumDefault':c[fid].get('enumDefault') or 0,'fieldValueType':c[fid]['type'],'nodeAppType':1,'nodeAppId':ws,'nodeId':src,'sureNodeId':src,'nodeName':sname,'nodeTypeId':styp,'nodeActionId':act,'fieldValueId':fid,'fieldValueName':c[fid]['controlName'],'fieldValue':''}
    P='6b200bba6833155b66a63a'
    n=f.add(q,ACTION,'Make the new draft order',action='1',ws=M)
    f.set(n,{'appId':M,'appType':1,'actionId':'1','fields':[v(x,q,'The order',M,7,'406',ctl) for x in (P+'3a','6b281bf0ee32e0febcef3851',P+'3c',P+'3e',P+'3f',P+'45',P+'47',P+'49',P+'4b')]+[
      {'fieldId':P+'39','type':11,'fieldValue':'4dfdd124-39de-4fa5-b94b-d7c1090db781'},
      {'fieldId':P+'42','type':16,'nodeAppType':100,'fieldValueId':'nowTime','nodeName':'System','fieldValueName':'Current time','nodeTypeId':100,'nodeId':'5d39140d381d42d20db0c4da','sureNodeId':'5d39140d381d42d20db0c4da','fieldValue':''}]})
    LN,OR='6b2b28234c38d63d3e7f9a62','6b2b28234c38d63d3e7f9a56'
    g=f.add(n,MANY,'Components that were added by hand',action='400',ws=C)
    f.set(g,{'appId':C,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(g,13,OR,'Manufacturing Order',29,'33',[ref(q,7,'rowid','Record ID','406')],'400',1),cond(g,13,LN,'Line of the bill',2,'8',(),'400')]]}]})
    a=f.add(g,ACTION,'They go on the new order as well',action='1',ws=C); K='6b2b28234c38d63d3e7f9a'
    f.set(a,{'appId':C,'appType':1,'actionId':'1','selectNodeId':g,'fields':[v(K+x,g,'Components that were added by hand',C,13,'400',cc) for x in ('58','60','5a','5b','5d')]+[
      {'fieldId':OR,'type':29,'enumDefault':1,'fieldValueType':29,'nodeAppType':1,'nodeAppId':M,'nodeId':n,'sureNodeId':n,'nodeName':'Make the new draft order','nodeTypeId':6,'nodeActionId':'1','fieldValueId':'rowid','fieldValueName':'Record ID','fieldValue':''}]})
    for x in (n,a):
        d=f.d(x); print([(y['fieldId'][-4:],y.get('nodeName'),y.get('fieldValueName'),y.get('fieldValue')) for y in d['fields'] if y.get('nodeId') or y.get('fieldValue')])
    _wf.update_process(s,W,name='Manufacturing - An order is duplicated',explain='Makes a new draft order for the same product, bill of material, quantity and locations. The bill gives its components; components added by hand are copied. Transfers, work orders and costs stay with the old order.')
    finish(f,'a manufacturing order can be duplicated')
except BaseException as e: print('ERR',repr(e)); unlock(W); raise
