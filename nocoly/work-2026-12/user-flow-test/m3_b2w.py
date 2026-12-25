from fixlib import *
import r5_new; r5_new.LANE='mrp2'
from r5_new import newflow,search,branch,cond,ref,finish
L=ws_id('BoM Lines'); B=ws_id('Bills of Materials'); COMP='6b200b8a050e3b2a11d0d377'; BILL='6b200b8a050e3b2a11d0d37e'; PT='6b2bb660ee32e0febcf2c51a'; DATA='6b2b76cf4c38d63d3e80f8d4'
f=newflow('Manufacturing - Bills of materials that go round in a circle are told','When a component is added to a bill of materials and the bills under it lead back to a product on the way, whoever saved it gets a message.','MRP-B2',
 lambda st:dict(name='A component is added or changed',appId=L,triggerId='2',assignFieldIds=[COMP,PT,BILL],operateCondition=[[cond(st,0,PT,'Product Template',29,'31',(),'',1),cond(st,0,BILL,'Bill of Materials',29,'31',(),'',1)]]),'A component is added or changed')
try:
    st=f.st; f._added=1
    has=search(f,st,'A bill of the component',B,[('6b200b777b41a95eb722be1b','Product',29,'33',[ref(st,0,PT,'Product Template')]),('6b200b777b41a95eb722be26','Active',36,'29',())])
    p=branch(f,has,'Is the component made by a bill?','Yes',[[cond(has,7,'rowid','Record ID',2,'7',(),'406')]],'No')
    own=search(f,p[0],'The bill of the line',B,[('rowid','Record ID',2,'1',[ref(st,0,BILL,'Bill of Materials')])])
    u=f.add(own,SUB,'Read it with all under it',ws=B)
    f.set(u,{'appId':B,'appType':8,'selectNodeId':own,'executeType':2,'nextExecute':True,'subProcessId':'6b2b76dff628c04aa3466c6a'}); print('sub',f.d(u).get('subProcessId'),f.d(u).get('selectNodeId'))
    rd=search(f,u,'The bill, read',B,[('rowid','Record ID',2,'1',[ref(own,7,'rowid','Record ID','406')])])
    code='''// Do the bills under this bill lead back to a product on the way? data: {B: {bill: {n name, l lines [variant, …]}}, V: {variant: {b bill}}}
var d = {}, said = '';
try { d = JSON.parse(String(input.data || '')) || {}; } catch (e) { d = {}; }
var B = d.B || {}, V = d.V || {}, done = {};
function walk(b, path) {
  if (said || !B[b]) return;
  var at = path.indexOf(b);
  if (at >= 0) { said = path.slice(at).concat([b]).map(function (x) { return B[x].n; }).join(' > '); return; }
  if (done[b]) return;
  (B[b].l || []).forEach(function (l) { var v = V[l[0]]; if (v && v.b) walk(v.b, path.concat([b])); });
  done[b] = 1;
}
var m = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/.exec(String(input.root || ''));
if (m) walk(m[0], []);
output = {said: said};'''
    c=f.add(rd,CODE,'Do they lead back?',action='102')
    f.set(c,{'actionId':'102','maxRetries':1,'code':code,'inputDatas':[{'name':'data','value':f'${rd}-{DATA}$','type':None,'nodeId':''},{'name':'root','value':f'${rd}-rowid$','type':None,'nodeId':''}]})
    f.results(c)
    print('results',[ (x.get('controlId'),x.get('controlName')) for x in (f.d(c).get('controls') or [])][:4])
    p2=branch(f,c,'Is there a circle?','Yes, they go round',[[cond(c,14,'said','said',2,'7',(),'102')]],'No circle')
    n=f.add(p2[0],CC,'They go round in a circle')
    f.set(n,{'appType':1,'sendContent':f'These bills of materials go round in a circle: ${c}-said$. None of these products can be made this way. Take one of the components out of its bill.','showTitle':True,
      'accounts':[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleTypeId':0,'roleName':'Initiator','avatar':'','count':0,'controlType':26,'flowNodeType':100,'appType':100}]})
    f._read(); finish(f,'a circle of bills over more than two levels is told to whoever closed it'); open('m3_b2w.id','w').write(f.wid)
except BaseException as e: print('ERR',repr(e),f.wid); raise
