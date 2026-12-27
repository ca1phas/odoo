"""E2E-WMS-B13, second half: inventory roles may not read Companies, so the small table with the time showed them "Cannot generate the Chart".
The time now also stands on Operation Types (hidden look-up through its Company), which all roles that see the stock reports may read; the two small tables read it there.   field | chart | data"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
from hap_cli.core import chart as C
CO='6ad980d7021d1ae0606cc6d8'; OT='6ac3228791143e1169ecc0aa'; REL='6b2a82af60452c88e555a74a'; SRC='6b30dbca3c113f17706509ac'; NAME='Stock Figures Made At (Service)'
PG={'date':'6afc10386e43cc3f393393a0','forecast':'6afc10396e43cc3f393393a4'}; K=json.load(open(f'{FIX}/work/extraz_chart.json')); un=lambda z: z.get('data',z) if isinstance(z,dict) else z
w=Sheet('Operation Types','E2E-WMS-B13',lane='servicex'); have={c['controlName']:c['controlId'] for c in w.controls}
if 'field' in sys.argv and NAME not in have:
    q=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':'6b201759050e3b2a11d0d64e','getTemplate':True}); b=next(c for c in (q.get('data') or q)['template']['controls'] if c['controlId']=='6b2e85d74c38d63d3e841f8a')
    n={k:v for k,v in b.items() if k not in ('controlId','sourceControl','relationControls','lastEditTime','deleteTime','worksheetId','sourceEntityName','row','col')}
    n.update(controlName=NAME,dataSource=f'${REL}$',sourceControlId=SRC,alias='x_stock_figures_made_at',fieldPermission='011',required=False,desc='',hint='',size=6)
    w.add([n],'hidden: when the figures of the stock reports were made, for the two report pages'); w.load(); have={c['controlName']:c['controlId'] for c in w.controls}
F=have.get(NAME); print('field',F)
if 'chart' in sys.argv and F:
    for k,i in K.items():
        q=un(C.get_chart(s,i,app_id=CO,page_id=PG[k])); q=q if q and q.get('pivotTable') else un(C.get_chart(s,i,app_id=OT,page_id=PG[k])); json.dump(q,open(f'{FIX}/backup/chart.{i}.{now().strftime("%d%H%M%S")}.json','w'),ensure_ascii=False)
        e={x:copy.deepcopy(q[x]) for x in ('filter','displaySetup','style','summary','country','auth','config') if x in q}; l=copy.deepcopy(q['pivotTable']['lines'][0]); l.update(controlId=F,c_Id=F); piv=copy.deepcopy(q['pivotTable']); piv['lines']=[l]; e.update(pivotTable=piv,yaxisList=[],sorts=[],views=[],sourceType=1)
        e['filter']['filterControls']=[{'controlId':F,'dataType':2,'spliceType':1,'filterType':8,'values':[],'isGroup':False}]
        r=un(C.save_chart(s,report_id=i,app_id=OT,name='When the stock figures were made',report_type=8,extra=e,worksheet_id=OT,owner_app_id=APP,page_id=PG[k])); print(k,'saved',str(r)[:80]); change_log(kind='chart',id=i,name='When the stock figures were made',finding='E2E-WMS-B13',lane='servicex',what='reads Operation Types instead of Companies, which inventory roles may not read')
for k,i in K.items():
    try: d=un(s.report_call('report/getData',{'reportId':i,'pageId':PG[k],'reload':True,'version':'6.5'},method='POST')) or {}; print(k,'data',json.dumps(d.get('data'),ensure_ascii=False)[:260],'status',d.get('status'),'worksheet',d.get('appId'))
    except Exception as x: print(k,'data?',str(x)[:200])
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':OT,'viewId':OT,'appId':APP,'pageSize':100,'pageIndex':1,'status':1,'getType':1,'searchType':1,'keyWords':'','filterControls':[],'isGetWorksheet':False}); d=r.get('data') or r; L=d if isinstance(d,list) else d.get('data',[]); print('operation types read',len(L),'with a company',sum(bool(x.get(REL)) and x.get(REL)!='[]' for x in L),'with the time',sum(bool(x.get(F)) for x in L) if F else '-')
