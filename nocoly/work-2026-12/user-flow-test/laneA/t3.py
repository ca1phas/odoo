from lib import *
from hap_cli.core import workflow as _wf, flow_node as _fn
from act import F,W as AW
name='ZZ TEST UAT CRM reminder trial'
r=subprocess.run(['hap','--profile','nocoly','workflow','create','-n',name,'-a',APP,'--type','date','-d','Trial of Lane A, 25 Dec 2026. Does nothing but note its time on TEST UAT CRM B8 trial activities. Can be deleted.','--json'],capture_output=True,text=True)
d=json.loads(r.stdout); wid=d.get('id') or d.get('processId') or d['data']['id']; print('created',wid); open('laneA/t3.id','w').write(wid)
lock(wid,'CRM-B8','crm'); f=mk(wid,'CRM-B8'); f.st=next(i for i,x in f.nodes.items() if x['type']==START); print({k:v for k,v in f.det[f.st].items() if v not in (None,'',[],{},False)})
cfg={'returns':[],'appId':AW.id,'appType':6,'triggerId':'2','assignFieldId':F['RT'],'assignFieldName':'Reminder Time (Service)','assignFieldType':16,'executeTimeType':0,'number':0,'unit':1,'time':'08:00','endTime':'08:00'}
_fn.save_node(s,wid,f.st,START,cfg,name='At the reminder time'); f._read(); x=f.det[f.st]; print({k:v for k,v in x.items() if v not in (None,'',[],{},False)})
