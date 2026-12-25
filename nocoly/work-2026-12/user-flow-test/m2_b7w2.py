from m2_g3a import *
from fixlib import _fn,_wf
I=load(); B=I['B']; F=I['F']; L=('MRP-B7','mrp2'); BP='6b29ff15ee32e0febcefafeb'; MOI='6b200bba6833155b66a63a2e'
from r5_new import mk
import r5_new; r5_new.LANE='mrp2'
old=json.load(open('fixes/backup/6b2932a6e4b29d3f7dd78375.25171407.json')); print(list(old)[:8])
f=mk('6b2932a6e4b29d3f7dd78375','MRP-B7'); f.added={F['g'],F['u'],F['a']}
g=F['g']; st=f.id('The order is confirmed')
f.remove(F['u'])
n=f.add(g,ACTION,'Each of them joins the order',action='1',ws=BP)
v=lambda fid,ty,src,nm,**k:{'fieldId':fid,'type':ty,'nodeAppType':1,'nodeAppId':BP,'nodeId':g,'sureNodeId':g,'nodeName':'The by-products of the bill','nodeTypeId':13,'nodeActionId':'400','fieldValueId':src,'fieldValueName':nm,'fieldValue':'',**k}
P,U,Q,SQ,SH,T='6b29ff17bb0a1fd6d9c15f2e','6b29ff17bb0a1fd6d9c15f30','6b29ff16bb0a1fd6d9c15f23','6b29ff16bb0a1fd6d9c15f24','6b2b3d6dee32e0febcf13bc9','6b29ff1860452c88e554e7c2'
f.set(n,{'appId':BP,'appType':1,'actionId':'1','selectNodeId':g,'executeType':2,'fields':[
  v(P,29,P,'By-product',enumDefault=1,fieldValueType=29), v(U,29,U,'Unit',enumDefault=1,fieldValueType=29), v(T,29,T,'Product Template',enumDefault=1,fieldValueType=29),
  v(Q,6,Q,'Quantity'), v(SQ,6,SQ,'Sequence'), v(SH,6,SH,'Cost Share (%)'),
  {'fieldId':B['Line of the Bill (Service)'],'type':2,'fieldValue':f'${g}-rowid$'},
  {'fieldId':B['Manufacturing Order'],'type':29,'enumDefault':1,'fieldValueType':29,'nodeAppType':1,'nodeAppId':MOI,'nodeId':st,'sureNodeId':st,'nodeName':'The order is confirmed','nodeTypeId':0,'fieldValueId':'rowid','fieldValueName':'Record ID','fieldValue':''}]})
d=f.d(n); print({k:d.get(k) for k in('selectNodeId','actionId','executeType')},[(x['fieldId'][-4:],x.get('nodeName'),x.get('fieldValueName'),x.get('fieldValue')) for x in d['fields'] if x.get('nodeId') or x.get('fieldValue')])
keep('F',{'n':n}); f.show(); print(f.check())
print(wf_info(F['child']) if F.get('child') else '')
