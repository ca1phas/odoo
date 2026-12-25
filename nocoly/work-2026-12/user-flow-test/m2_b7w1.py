from m2_g3a import *
from fixlib import _fn,_wf
from r5_new import cond,ref
import r5_new; r5_new.LANE='mrp2'
from r5_new import mk
I=load(); B=I['B']; M7=I['M7']; L=('MRP-B7','mrp2'); BP='6b29ff15ee32e0febcefafeb'; MOI='6b200bba6833155b66a63a2e'
BILL='6b29ff17bb0a1fd6d9c15f32'; FLAG=M7['By-products Listed (Service)']
NM='Manufacturing Sub - A by-product of the bill joins its order'
f=Flow('6b2932a6e4b29d3f7dd78375',*L); st=f.id('The order is confirmed')
try:
    bill=f.id('Its bill of materials')
    g=f.add('One work order per operation',MANY,'The by-products of the bill',action='400',ws=BP)
    f.set(g,{'appId':BP,'appType':1,'actionId':'400','relation':True,'filters':[{'spliceType':1,'conditions':[[cond(g,13,BILL,'Bill of Materials',29,'33',[ref(bill,7,'rowid','Record ID','406')],'400',1)]]}]})
    u=f.add(g,SUB,'Each of them joins the order',ws=BP); d=f.d(u); print('child',d.get('subProcessId')); child=d.get('subProcessId')
    f.set(u,{'appId':BP,'appType':1,'selectNodeId':g,'executeType':2,'nextExecute':True,'executeAllCount':50000,**({'subProcessId':child} if child else {})}); d=f.d(u); child=d.get('subProcessId'); print('child',child)
    a=f.add(u,ACTION,'The order has its by-products listed',action='2',ws=MOI)
    f.set(a,{'appId':MOI,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':FLAG,'type':36,'fieldValue':'1'}]})
    keep('F',{'child':child,'g':g,'u':u,'a':a})
    if not child: raise Stop('no child')
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','save-variables',child,'-a',APP,'-y','--variables-json',json.dumps([{'name':'order','type':2,'description':'The record ID of the manufacturing order'}])],capture_output=True,text=True); print(r.stdout[-300:],r.stderr[-300:])
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','variables',child,'-a',APP],capture_output=True,text=True); print(r.stdout[:600])
    f.show()
except BaseException as e: print('ERR',repr(e)); f.drop(); raise
