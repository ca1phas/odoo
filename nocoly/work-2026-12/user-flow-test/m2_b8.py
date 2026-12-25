from m2_g3a import *
import r5_new as N
from r5_new import cond,ref,mk
from fixlib import _ws,_wf,_fn
N.LANE='mrp2'; L=('MRP-B8','mrp2'); M=ws_id('Manufacturing Orders'); C='6b2b281ebb0a1fd6d9c2763d'
m=Sheet('Manufacturing Orders',*L)
if not any(b['name']=='Duplicate' for b in m.buttons()):
    old=m.buttons(); bk=m._backup('buttons',old); d={k:v for k,v in Sheet('Purchase Orders').button('Duplicate').items() if k not in('btnId','updateTime','updateAccountId','worksheetId','iconUrl')}
    d.update(workflowId='',workflowType=1,filters=[],isAllView=1,displayViews=[],desc='Makes a new draft order for the same product, bill of material and quantity. Transfers, work orders and costs stay with this order.')
    r=_ws.save_button(s,M,d,app_id=APP); print(json.dumps(r)[:200]); o={b['btnId']:b for b in old}; print('others changed',[b['name'] for b in m.buttons() if b['btnId'] in o and o[b['btnId']]!=b])
    change_log(kind='button',id=m.button('Duplicate')['btnId'],name='Manufacturing Orders: Duplicate',finding=L[0],lane=L[1],what='new button',before='',backup=bk)
b=m.button('Duplicate'); print(b['btnId'])
wid=load().get('B8',{}).get('wid')
if not wid:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','list','-a',APP],capture_output=True,text=True).stdout
    try: J=json.loads(r)
    except Exception: print(r[:300]); J=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('id') and x.get('name')=='Duplicate': yield x
            for v in x.values(): yield from walk(v)
        elif isinstance(x,list):
            for v in x: yield from walk(v)
    c=[x for x in walk(J)]; print([(x['id'],x.get('name'),x.get('createdDate'),x.get('startAppId')) for x in c])
    r=s.workflow_call('process/getTriggerProcessList',{'triggerId':b['btnId']},method='GET') if not c else None; print(json.dumps(r)[:400] if r else '')
    if len(c)==1: keep('B8',{'wid':c[0]['id'],'btn':b['btnId']})
