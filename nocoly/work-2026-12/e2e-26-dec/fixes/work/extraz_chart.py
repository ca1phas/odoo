"""E2E-WMS-B13: the small table that says when the stock figures were made, one for each page.   make | data"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
from hap_cli.core import chart as C
CO='6ad980d7021d1ae0606cc6d8'; FLD='6b30dbca3c113f17706509ac'; PG={'date':'6afc10386e43cc3f393393a0','forecast':'6afc10396e43cc3f393393a4'}
JP=f'{FIX}/work/extraz_chart.json'; K=json.load(open(JP)) if os.path.exists(JP) else {}
o=json.load(open('tmp/extraz/chart_forecast.json')); un=lambda z: z.get('data',z) if isinstance(z,dict) else z
def body(vals):
    e={k:copy.deepcopy(o[k]) for k in('filter','displaySetup','style','summary','country','auth','config') if k in o}
    e['filter']={k:v for k,v in e['filter'].items() if k not in('filterControls','filterId','items')}; e['filter'].update(viewId='',filterId='')
    e['displaySetup'].update(showTitle=False,showRowList=False,showTotal=False); e['style']['paginationVisible']=False
    line={**copy.deepcopy(o['pivotTable']['lines'][0]),'controlId':FLD,'c_Id':FLD,'rename':'Stock figures','xaxisEmpty':False}
    piv=copy.deepcopy(o['pivotTable']); piv.update(lines=[line],columns=[],showLineTotal=False,showColumnTotal=False); e['pivotTable']=piv
    e['yaxisList']=vals; e['sorts']=[]; e['views']=[]; e['sourceType']=1; return e
if 'make' in sys.argv:
    for k,p in PG.items():
        if K.get(k): continue
        r=un(C.save_chart(s,app_id=CO,name='When the stock figures were made',report_type=8,extra=body([]),worksheet_id=CO,owner_app_id=APP,page_id=p)); print(k,str(r)[:160]); i=r.get('reportId') or r.get('id') if isinstance(r,dict) else r; K[k]=i; json.dump(K,open(JP,'w'))
        change_log(kind='chart',id=i,name='When the stock figures were made',finding='E2E-WMS-B13',lane='extraz',what=f'new chart on Companies for the page {k}')
for k,i in K.items():
    q=un(C.get_chart(s,i,app_id=CO,page_id=PG[k])); print(k,i,q.get('name'),q.get('reportType'),[(l['controlId'][-4:],l['rename']) for l in q['pivotTable']['lines']],len(q.get('yaxisList') or []),q['displaySetup']['showRowList'],q.get('auth'))
    try: d=un(s.report_call('report/getData',{'reportId':i,'pageId':PG[k],'reload':True,'version':'6.5'},method='POST')); print('data',json.dumps((d or {}).get('data'),ensure_ascii=False)[:400],'status',(d or {}).get('status'))
    except Exception as e: print('data?',str(e)[:200])
if 'try' in sys.argv:
    cnt=dict(controlId='record_count',controlName='Record count',controlType=10000000,normType=5,rename='',magnitude=0,suffix='',dot=0,fixType=0,sortType=0,advancedSetting={},hide=False,emptyShowType=0)
    w=Sheet('Companies','x','extraz'); nm=next(c['controlId'] for c in w.controls if c.get('attribute')==1); src='6b2b3b4b3c113f1770605471'
    def go(t,vals,cid,**k):
        e=body(vals); l=e['pivotTable']['lines'][0]; l.update(controlId=cid,c_Id=cid,**k); C.save_chart(s,report_id=K['date'],app_id=CO,name='When the stock figures were made',report_type=8,extra=e,worksheet_id=CO,owner_app_id=APP,page_id=PG['date'])
        r=s.report_call('report/getData',{'reportId':K['date'],'pageId':PG['date'],'reload':True,'version':'6.5'},method='POST'); d=un(r) or {}; print(t,{k:(json.dumps(v,ensure_ascii=False)[:200]) for k,v in d.items() if k in('data','valueMap','status','contrastData')},(r or {}).get('msg') if isinstance(r,dict) else '')
    go('name, no value',[],nm); go('name, count',[cnt],nm)
    for ps in (1,6,7,13): go(f'time as {ps}, count',[cnt],src,particleSizeType=ps)
    C.save_chart(s,report_id=K['date'],app_id=CO,name='When the stock figures were made',report_type=8,extra=body([]),worksheet_id=CO,owner_app_id=APP,page_id=PG['date'])
