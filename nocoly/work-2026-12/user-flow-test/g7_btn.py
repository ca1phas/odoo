from fixlib import *
import copy
from fixlib import _ws
w=Sheet('Leads','CRM-G7','crm'); L=w.id; MI=w.c('Merged Into')['controlId']; MO=w.c('Merged Opportunities')['controlId']; ST=w.c('Status')['controlId']
tpl=w.rule('Orders show when there are some')
for nm,cid,flt in (('Merged Into shows on a merged opportunity',MI,MI),('Merged Opportunities show when there are some',MO,MO)):
    if any(r['name']==nm for r in w.rules()): continue
    r=copy.deepcopy(tpl); r['ruleId']=''; r['name']=nm; r['disabled']=False
    f=r['filters'][0]['groupFilters'][0]; f.update(controlId=flt,dataType=29,filterType=8,value='',values=[]); f['spliceType']=1
    r['ruleItems'][0]['controls']=[{'controlId':cid,'childControlIds':[]}]
    w.save_rule(r,'shown only when it is filled')
if not any(b['name']=='Merge' for b in w.buttons()):
    old=w.buttons(); w._backup('buttons',old)
    f=copy.deepcopy(w.button('6aad1469e43d174ab374fba1')['filters'][0]); f['values']=['cf65306f-f6de-40a1-8572-c16701052eee','1f16a74a-0957-42f6-835d-1e4c377c209b']
    c=next(b for b in Sheet('Contacts').buttons() if b['name']=='Merge Contacts')
    d={k:v for k,v in c.items() if k not in('btnId','updateTime','updateAccountId')}
    d.update(name='Merge',worksheetId=L,filters=[f],clickType=2,writeControls=[],workflowType=1,workflowId='',isAllView=1,displayViews=[],isBatch=True,
      confirmMsg='The most advanced opportunity stays. It takes over the activities, orders, notes and tags of the others, and they are archived. This cannot be undone.',sureName='Merge',cancelName='Cancel',enableConfirm=True,
      desc='Tick two to five opportunities to make one of them. The most advanced one stays and takes over the activities, orders, notes and tags of the others, which are archived.')
    r=_ws.save_button(s,L,d,app_id=APP); print(json.dumps(r)[:400])
    change_log(kind='button',id=r.get('data') if isinstance(r,dict) else str(r),name='Leads: Merge',finding='CRM-G7',lane='crm',what='new button for several ticked opportunities',before='')
b=w.button('Merge'); print(json.dumps(b,ensure_ascii=False)[:1500])
import subprocess
print(subprocess.run(['hap','--profile','nocoly','workflow','list','-a',APP,'-k','Merge'],capture_output=True,text=True).stdout[-900:])
