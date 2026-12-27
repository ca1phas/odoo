"""E2E-WMS-B13: a hidden text on Companies that says when the stock figures were made.   look | add | read"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
from hap_cli.core import chart as C
CO='6ad980d7021d1ae0606cc6d8'; SRC='6b2b3b4b3c113f1770605471'; N='Stock Figures Made At (Service)'; x=f'DATEADD(${SRC}$,"+2m",2)'   # the refresh writes its time two minutes early, to look at those minutes again the next time
two=lambda e: f'RIGHT(CONCAT("0",{e}),2)'
EX=f'IF(ISBLANK(${SRC}$),"",CONCAT("Figures made at ",{two(f"DAY({x})")},"/",{two(f"MONTH({x})")},"/",YEAR({x})," ",{two(f"IF(HOUR({x})<1,12,IF(HOUR({x})>12,HOUR({x})-12,HOUR({x})))")},":",{two(f"MINUTE({x})")},IF(HOUR({x})>11," PM"," AM")))'
if 'look' in sys.argv:
    r=C.get_chart(s,'6afc103d283f209a43cefd5f',app_id='6afc0843771578d47519870e',page_id='6afc10396e43cc3f393393a4'); r=r.get('data',r); json.dump(r,open('tmp/extraz/chart_forecast.json','w'),ensure_ascii=False)
    print({k:(json.dumps(v,ensure_ascii=False)[:260]) for k,v in r.items() if v not in (None,'',[],{}) and k not in('controls','axisControls','account','createdBy','lastModifiedBy','splitId')})
    c=Sheet('Vendor Pricelists','x','extraz').c('Name (Service)'); print({k:v for k,v in c.items() if k in('dataSource','advancedSetting','enumDefault','enumDefault2','fieldPermission','strDefault','unit','dot')})
w=Sheet('Companies','E2E-WMS-B13','extraz'); have=[c for c in w.controls if c['controlName']==N]
if 'add' in sys.argv and not have:
    c=Sheet('Vendor Pricelists','x','extraz').c('Name (Service)'); f={k:copy.deepcopy(c[k]) for k in('type','strDefault','advancedSetting','size','enumDefault','enumDefault2') if k in c}; src=w.c('Stock Report Refreshed At (Service)')
    f.update(controlName=N,alias='x_stock__figures_made_at',row=9999,col=0,hint='',desc='',fieldPermission='011',sectionId=src.get('sectionId',''),dataSource=json.dumps({'type':'mdfunction','expression':EX,'status':1},ensure_ascii=False)); w.add([f],'Says when the figures of the stock reports were made; shown on the pages Inventory at Date and Forecast')
if 'fix' in sys.argv: w.change({N:{'dataSource':json.dumps({'type':'mdfunction','expression':EX,'status':1},ensure_ascii=False)}},'two minutes are added: the refresh writes its time two minutes early')
if 'read' in sys.argv or 'add' in sys.argv:
    w=Sheet('Companies','x','extraz'); c=w.c(N); un=lambda z: z.get('data',z) if isinstance(z,dict) else z
    q=un(un(s.api_call('Worksheet','GetFilterRows',{'worksheetId':CO,'appId':APP,'viewId':CO,'pageIndex':1,'pageSize':5,'filterControls':[]}))); q=q if isinstance(q,list) else q.get('data') or []; print(c['controlId'],c['type'],c['fieldPermission'],[(repr(z.get(SRC)),repr(z.get(c['controlId']))) for z in q])
    from hap_cli.core import record as R
    g=R.get_record(s,CO,q[0]['rowid'],app_id=APP) if 'app_id' in __import__('inspect').signature(R.get_record).parameters else R.get_record(s,CO,q[0]['rowid']); t=json.dumps(g,ensure_ascii=False); i=[t[m.start():m.start()+120] for m in re.finditer(c['controlId'][-10:]+'|'+SRC,t)]; print(i[:4])
