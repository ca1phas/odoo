"""Read-only snapshot of EMS: worksheets, fields, views, buttons, rules, workflows."""
import json, sys, concurrent.futures as cf, time, os
from hap_cli.core.session import Session
from hap_cli.core import workflow as wf
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'snap')
s=Session.load('nocoly')
info=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':True}) if False else None
app=json.load(open('/root/.claude/projects/-home-user-odoo/ed308947-7961-59ee-a16a-55535c205df3/tool-results/toolu_01Sm2UBd7Xckt9GpUAK8hnM3.txt'))['data']
rows=[]
def walk(items,sec,child=''):
    for i in items or []:
        if i['type']==2: continue
        rows.append(dict(id=i['id'],name=i['name'],type=i['type'],status=i['status'],alias=i.get('alias',''),section=sec,child=child))
for sec in app['sections']:
    walk(sec['items'],sec['name'])
    for c in sec.get('childSections',[]):
        walk(c.get('items'),sec['name'],c['name'])
json.dump(rows,open(f'{OUT}/menu.json','w'),ensure_ascii=False,indent=1)
print('menu entries',len(rows),'worksheets',sum(r['type']==0 for r in rows),'pages',sum(r['type']==1 for r in rows))
def one(r):
    ses=Session.load('nocoly')
    for k in range(3):
        try:
            d=ses.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':r['id'],'getTemplate':True,'getViews':True,'getRules':True,'getSwitchPermit':True,'appId':APP})
            b=ses.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':r['id'],'appId':APP})
            json.dump({'menu':r,'info':d,'btns':b},open(f"{OUT}/ws/{r['id']}.json",'w'),ensure_ascii=False)
            return r['name'],True
        except Exception as e:
            err=repr(e)[:200]; time.sleep(1+k)
    return r['name'],err
t=time.time()
with cf.ThreadPoolExecutor(8) as ex:
    res=list(ex.map(one,[r for r in rows if r['type']==0]))
bad=[x for x in res if x[1] is not True]
print('read',len(res)-len(bad),'failed',bad,round(time.time()-t,1),'s')
pl=wf.get_process_list(s,APP,page_size=0)
json.dump(pl['data'],open(f'{OUT}/workflows.json','w'),ensure_ascii=False)
print('workflows',pl['count'],'on',sum(bool(p.get('enabled')) for p in pl['data']))
