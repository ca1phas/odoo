from fixlib import *
import r5_new; r5_new.LANE='mrp2'
from r5_new import newflow,search,branch,cond,ref,finish
B=ws_id('Bills of Materials'); ACT='6b200b777b41a95eb722be26'; PR='6b200b777b41a95eb722be1b'; VR='6b200b777b41a95eb722be1d'; DATA='6b2b76cf4c38d63d3e80f8d4'; L=ws_id('BoM Lines')
SN='A bill is active again or gets another product'
f=newflow('Manufacturing - A bill of materials that goes round in a circle is not active','When a bill of materials is switched on again, or gets another product, and its own components lead back to that product, the bill is switched off and whoever did it gets a message.','MRP-B2',
 lambda st:dict(name=SN,appId=B,triggerId='4',assignFieldIds=[ACT,PR,VR],operateCondition=[[cond(st,0,ACT,'Active',36,'29'),cond(st,0,PR,'Product',29,'31',(),'',1)]]),SN)
try:
    st=f.st; f._added=1
    u=f.add(st,SUB,'Read it with all under it',ws=B)
    f.set(u,{'appId':B,'appType':8,'selectNodeId':st,'executeType':2,'nextExecute':True,'subProcessId':'6b2b76dff628c04aa3466c6a'}); print('sub',f.d(u).get('subProcessId'),f.d(u).get('selectNodeId'))
    rd=search(f,u,'The bill, read',B,[('rowid','Record ID',2,'1',[ref(st,0,'rowid','Record ID')])])
    code='''// Do the components of this bill lead back to its own product? data: {B: {bill: {n name, t product, v variant, l lines [variant, …]}}, V: {variant: {b bill}}}
var d = {}, said = '';
try { d = JSON.parse(String(input.data || '')) || {}; } catch (e) { d = {}; }
var B = d.B || {}, V = d.V || {}, done = {};
var m = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/.exec(String(input.root || '')), root = m ? m[0] : '';
function same(x) { var a = B[root], b = B[x]; return x === root || (!!a.t && a.t === b.t && (!a.v || !b.v || a.v === b.v)); }
function walk(b, path) {
  if (said || !B[b] || done[b]) return;
  if (path.length && same(b)) { said = path.concat([b]).map(function (x) { return B[x].n; }).join(' > '); return; }
  if (path.length) done[b] = 1;
  (B[b].l || []).forEach(function (l) { var v = V[l[0]]; if (v && v.b) walk(v.b, path.concat([b])); });
}
if (root && B[root]) walk(root, []);
output = {said: said};'''
    open('m4_b2.js','w').write(code)
    c=f.add(rd,CODE,'Do they lead back?',action='102')
    f.set(c,{'actionId':'102','maxRetries':1,'code':code,'inputDatas':[{'name':'data','value':f'${rd}-{DATA}$','type':None,'nodeId':''},{'name':'root','value':f'${rd}-rowid$','type':None,'nodeId':''}]})
    f.results(c)
    p2=branch(f,c,'Is there a circle?','Yes, they go round',[[cond(c,14,'said','said',2,'7',(),'102')]],'No circle')
    a=f.add(p2[0],ACTION,'The bill is not active',action='2',ws=B)
    f.set(a,{'appId':B,'appType':1,'actionId':'2','selectNodeId':st,'fields':[{'fieldId':ACT,'type':36,'enumDefault':0,'fieldValue':'0','nodeId':'','fieldValueId':''}]})
    n=f.add(a,CC,'It is told why')
    f.set(n,{'appType':1,'sendContent':f'This bill of materials was switched off, because the bills go round in a circle: ${c}-said$. None of these products can be made this way. Take one of the components out of its bill, then switch Active on again.','showTitle':True,
      'accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleTypeId':0,'roleName':'Initiator','avatar':'','count':0,'controlType':26,'flowNodeType':100,'appType':100}]})
    f._read(); print(json.dumps(f.d(a).get('fields'),ensure_ascii=False)[:500]); print(json.dumps(f.d(n).get('accounts'),ensure_ascii=False)[:300])
    finish(f,'a bill switched on again, or given another product, that leads back to its own product is switched off and it is told'); open('m4_b2.id','w').write(f.wid)
except BaseException as e: print('ERR',repr(e),f.wid); raise
