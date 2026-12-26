#!/usr/bin/env python3
"""Read-only snapshot of EMS: menu, worksheets (fields, views, rules, switches), buttons, workflows.   ./snap.py [out folder, default snap]"""
import json, os, subprocess, sys, time, concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import workflow as wf
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; R=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(R,sys.argv[1] if len(sys.argv)>1 else 'snap'); os.makedirs(OUT+'/ws',exist_ok=True)
r=subprocess.run(['hap','--profile','nocoly','--json','app','info','-a',APP],capture_output=True,text=True); assert r.returncode==0,r.stderr[:300]
app=json.loads(r.stdout); app=app.get('data',app); assert app['name']=='EMS',app['name']; json.dump(app,open(f'{OUT}/app.json','w'),ensure_ascii=False)
rows=[]
def walk(items,sec,child=''):
    for i in items or []:
        if i['type']==2: continue
        rows.append(dict(id=i['id'],name=i['name'],type=i['type'],status=i['status'],alias=i.get('alias',''),section=sec,child=child))
for sec in app['sections']:
    walk(sec.get('items'),sec['name'])
    for c in sec.get('childSections') or []: walk(c.get('items'),sec['name'],c['name'])
json.dump(rows,open(f'{OUT}/menu.json','w'),ensure_ascii=False,indent=1)
print('menu entries',len(rows),'worksheets',sum(r['type']==0 for r in rows),'pages',sum(r['type']==1 for r in rows))
def one(r):
    ses=Session.load('nocoly')
    for k in range(4):
        try:
            d=ses.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':r['id'],'getTemplate':True,'getViews':True,'getRules':True,'getSwitchPermit':True,'appId':APP}); d=d.get('data',d) if 'template' not in d else d
            assert d.get('template',{}).get('controls'),'no fields'
            b=ses.api_call('Worksheet','GetWorksheetBtns',{'worksheetId':r['id'],'appId':APP}); b=b.get('data',b) if isinstance(b,dict) else b
            json.dump({'menu':r,'info':d,'btns':b},open(f"{OUT}/ws/{r['id']}.json",'w'),ensure_ascii=False); return r['name'],True
        except Exception as e: err=repr(e)[:200]; time.sleep(1+k)
    return r['name'],err
t=time.time()
with cf.ThreadPoolExecutor(8) as ex: res=list(ex.map(one,[r for r in rows if r['type']==0]))
bad=[x for x in res if x[1] is not True]; print('read',len(res)-len(bad),'failed',bad,round(time.time()-t,1),'s')
s=Session.load('nocoly'); pl=wf.get_process_list(s,APP,page_size=0); json.dump(pl['data'],open(f'{OUT}/workflows.json','w'),ensure_ascii=False)
print('workflows',pl['count'],'on',sum(bool(p.get('enabled')) for p in pl['data'])); json.dump({'read':time.strftime('%Y-%m-%d %H:%M',time.gmtime(time.time()+8*3600))},open(f'{OUT}/when.json','w'))
