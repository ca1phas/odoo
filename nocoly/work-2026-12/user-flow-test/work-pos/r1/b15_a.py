import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _ws
J=Sheet('Journal Items','POS-B15','pos'); I=Sheet('Invoices'); g=lambda n:J.c(n)['controlId']
def flt(cid,dt,ft,val='',cur='',er=0,sp=1): return {'controlId':cid,'dataType':dt,'spliceType':sp,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':val,'values':[val] if val else [],'minValue':None,'maxValue':None,'isAsc':False,'dynamicSource':[{'rcid':'','cid':cur,'staticValue':'','isAsync':False,'type':0}] if cur else [],'advancedSetting':None,'isGroup':False,'groupFilters':None,'emptyRule':er}
POSTED='c4c89d23-a8ca-58fa-8b1c-29ba0a6c6a15'
grp={**flt('',1,0),'isGroup':True,'groupFilters':[flt(g('Debit'),6,2,cur=g('Credit'),sp=2),flt(g('Credit'),6,2,cur=g('Debit'),sp=2)]}
picker=[flt(g('Account'),29,24,cur=g('Account')),flt(g('Partner'),29,24,cur=g('Partner'),er=1),flt(g('Status'),11,2,POSTED),flt(g('Residual Amount'),31,6,'0'),grp]
if not any(c['controlName']=='Reconcile With' for c in J.controls):
    t=copy.deepcopy(I.c('Item to Add')); [t.pop(k,None) for k in('controlId','alias','id')]
    t.update(attribute=0,controlName='Reconcile With',alias='x_invoicing__reconcile_with',enumDefault=2,enumDefault2=0,fieldPermission='011',desc='The open items on the same account that settle this one, such as a payment.',hint='',required=False,sourceControlId='',
      showControls=[g('Number'),g('Date'),g('Residual Amount'),g('Partner')])
    t['advancedSetting']={**{k:v for k,v in t['advancedSetting'].items() if not k.startswith('def')},'filters':json.dumps(picker)}
    J.add([t],'what a journal item is reconciled with, filled in the window of the button Reconcile')
c=J.c('Reconcile With'); print(c['controlId'],c['enumDefault'],c['fieldPermission'],c['dataSource'],c['showControls'],c['advancedSetting'].get('filters')[:200])
if not any(b['name']=='Reconcile' for b in J.buttons()):
    old=J.buttons(); J._backup('buttons',old); m=J.button('Move to Another Period')
    d={k:v for k,v in m.items() if k not in('btnId','updateTime','updateAccountId')}; p=copy.deepcopy(m['filters'][0]); q=lambda cid,dt,ft,val:{**copy.deepcopy(p),'controlId':cid,'dataType':dt,'filterType':ft,'value':val,'values':[val] if val else []}
    d.update(name='Reconcile',worksheetId=J.id,filters=[p,q(g('Residual Amount'),31,6,'0'),q(g('Account is matched'),30,2,'1')],clickType=3,workflowType=1,workflowId='',writeControls=[{'controlId':c['controlId'],'type':3,'defsource':''}],desc='Settles this open item with others on the same account, such as a sale on account with the payment for it. To undo it, open the match in Reconciliations and press Unreconcile.',advancedSetting={k:v for k,v in m['advancedSetting'].items() if not k.startswith('remark')})
    r=_ws.save_button(s,J.id,d,app_id=APP); print(json.dumps(r)[:300]); change_log(kind='button',id=str(r),name='Journal Items: Reconcile',finding='POS-B15',lane='pos',what='new button',before='')
print(json.dumps({k:v for k,v in J.button('Reconcile').items() if v not in(None,'',[],{})},ensure_ascii=False)[:1500])
r=s.api_call; import subprocess
print(subprocess.run(['hap','--profile','nocoly','workflow','list','-a',APP,'-k','Reconcile'],capture_output=True,text=True).stdout[-900:])
