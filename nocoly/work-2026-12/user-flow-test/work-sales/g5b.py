from fixlib import *
from fixlib import _ws
o=Sheet('Orders','SALES-G5','sales'); b=[x for x in _ws.get_buttons(s,o.id,app_id=APP)] if 0 else s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':o.id,'appId':APP}); b=b if isinstance(b,list) else b['data']
if not [x for x in b if x['name']=='Remove Shipping']:
    o._backup('buttons',b)
    c=[x for x in b if x['name']=='Add Shipping'][0]
    d={k:v for k,v in copy.deepcopy(c).items() if k not in('btnId','updateTime','updateAccountId')}
    st,tpl,num=copy.deepcopy(c['filters'])
    st.update(filterType=2,values=['df9b6145-8288-489c-b823-e572fd22a5cb'])
    num['controlId']='6b29efc13c113f17705ecb87'; num['dataType']=37
    lk=copy.deepcopy(tpl); lk['controlId']=o.c('Locked')['controlId']
    d.update(name='Remove Shipping',filters=[st,lk,num],clickType=2,enableConfirm=True,writeControls=[],workflowType=1,workflowId='',confirmMsg='The shipping charge that is not invoiced yet is taken off this order, and its delivery method is emptied.',sureName='Remove',cancelName='Cancel',desc='Takes the shipping charge off a confirmed order, as long as it is not invoiced.')
    r=_ws.save_button(s,o.id,d,app_id=APP); print(str(r)[:300])
b=s.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':o.id,'appId':APP}); b=b if isinstance(b,list) else b['data']
x=[x for x in b if x['name']=='Remove Shipping'][0]; print(json.dumps({k:x.get(k) for k in('btnId','clickType','confirmMsg','workflowType','workflowId','isAllView','filters')},ensure_ascii=False)[:1500])
print(subprocess.run(['hap','--profile','nocoly','workflow','list','-a',APP,'-k','Remove Shipping'],capture_output=True,text=True).stdout[-700:])
f=Flow('6b29edabfde3866cd8e42cd9','SALES-G5','sales'); x=[k for k in f.det if f.det[k].get('name')=='The order, if it still has a delivery method'][0]; print(json.dumps({k:v for k,v in f.det[x].items() if k in('filters','actionId','appId','numberFieldValue','execute','executeType')},ensure_ascii=False)[:1500]); y=[k for k in f.det if f.det[k].get('name')=='How many delivery lines it has'][0]; print(json.dumps(f.det[y].get('filters'),ensure_ascii=False)[:2500]); f.drop()
