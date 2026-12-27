import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
import inspect
from hap_cli.core import chart as C
print(inspect.signature(C.save_chart)); print(inspect.signature(C.get_chart))
N=json.load(open('tmp/salesr/nodes.json')); CO='6ad980d7021d1ae0606cc6d8'
for k,v in N.items():
    if isinstance(v['nodes'],list) and any(n.get('app')==CO and n['type']==6 for n in v['nodes']) and ('tock' in v['name'] or 'orecast' in v['name']): print(k,'on' if v['on'] else 'OFF',v['name'],'|',v.get('ws'),'|',len(v['nodes']),[n['name'][:44] for n in v['nodes']][:16])
r=C.get_chart(s,'6afc103d283f209a43cefd5f',APP) if len(inspect.signature(C.get_chart).parameters)>2 else C.get_chart(s,'6afc103d283f209a43cefd5f')
r=r.get('data',r); json.dump(r,open('tmp/extraz/chart_forecast.json','w'),ensure_ascii=False); print({k:(json.dumps(v,ensure_ascii=False)[:230]) for k,v in r.items() if k in('id','name','reportType','appId','viewId','filter','xaxes','yaxisList','pivotTable','style','displaySetup','country','auth','summary','sourceType','isPublic')})
w=Sheet('Vendor Pricelists','x','extraz'); c=w.c('Name (Service)'); print({k:v for k,v in c.items() if k in('dataSource','advancedSetting','enumDefault','enumDefault2','fieldPermission','strDefault','type','unit','dot')})
d=Sheet('Companies','x','extraz'); print([(x['controlName'],x['type'],x['row'],x.get('sectionId','')[-4:]) for x in d.controls if 'Service' in x['controlName']][:8],len(d.controls))
