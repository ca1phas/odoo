from fixlib import *
from fixlib import _ws,_wf
import subprocess
def flows():
    r=subprocess.run(['hap','--profile','nocoly','workflow','list','-a',APP,'-k','rchive','--json'],capture_output=True,text=True); d=json.loads(r.stdout); out={}
    def walk(o):
        if isinstance(o,dict):
            if 'id' in o and 'name' in o: out[o['id']]=o['name']
            for v in o.values(): walk(v)
        elif isinstance(o,list):
            for v in o: walk(v)
    walk(d); return out
T=Sheet('Mediums'); tb={b['name']:b for b in T.buttons()}; TA=[c for c in T.controls if c['controlName']=='Active'][0]['controlId']; tv={v['name']:T.view(v['viewId']) for v in T.views()}
res={}
for wn in ('Stages','Sources','Activity Plans'):
    W=Sheet(wn,'CRM-G1','crm'); A=W.c('Active')['controlId']; W._backup('buttons',W.buttons())
    for bn in ('Archive','Unarchive'):
        if any(b['name']==bn for b in W.buttons()): continue
        had=flows(); d=json.loads(json.dumps({k:v for k,v in tb[bn].items() if k not in('btnId','updateTime','updateAccountId')}).replace(TA,A)); d.update(worksheetId=W.id,workflowId='')
        r=_ws.save_button(s,W.id,d,app_id=APP); b=W.button(bn); new=[]
        for k in range(8):
            new=[i for i in flows() if i not in had]
            if new: break
            time.sleep(1.5)
        res[f'{wn}|{bn}']=(b['btnId'],new); change_log(kind='button',id=b['btnId'],name=f'{wn}: {bn}',finding='CRM-G1',lane='crm',what='new button',before='')
json.dump(res,open('r4_g1.json','w')); print(res)
print(T.views()[1].keys() if 0 else '', {k:v for k,v in tb['Unarchive'].items() if k in('confirmMsg','sureName','desc','enableConfirm')})
