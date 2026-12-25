import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *; from fixlib import _keys
from hap_cli.core import chart, page as pg
import uuid
C='6b2aa574edbe0c4353941bcf'; W='6b2aa3d14c38d63d3e7f48a8'; P='6b2aa571880b6e1f7f905ed5'
g=lambda i: (lambda c:c.get('data',c))(chart.get_chart(s,i,page_id=P))
u=Sheet('Time Off Balances').c('Counted in'); print(u['type'],u.get('sourceControlType'),u.get('dataSource'))
o=json.load(open(f'{FIX}/backup/chart.{C}.json'))
def flt(v):
    r=s.api_call('Worksheet','SaveWorksheetFilter',{'filterId':'','name':'','type':'','worksheetId':W,'appId':APP,'module':2,'items':[{'controlId':u['controlId'],'dataType':u.get('sourceControlType') or 2,'spliceType':1,'filterType':2,'dateRange':0,'dateRangeType':0,'value':'','values':[v],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'isGroup':False,'groupFilters':None}]}); return (r.get('data') or r)['filterId']
def fields(v,desc):
    F={k:x for k,x in o['filter'].items() if k not in('filterControls','conditions','filterName')}; F['filterId']=flt(v)
    return {**{k:copy.deepcopy(x) for k,x in o.items() if k not in('controls','account','createdDate','views','name','data')},'filter':F,'desc':desc}
lock(C,'HR-G5','hr')
try:
    chart.update_chart(s,report_id=C,app_id=W,worksheet_id=W,owner_app_id=APP,name='Days left by type',extra=fields('days','How many days all employees together have left of each type today. Types taken by the hour are in the chart beside it.'))
    print(*_keys(o,g(C))[:12],sep='\n')
    p=pg.get_page(s,P); H=next((c for c in p['components'] if c.get('name')=='Hours left by type'),None)
    if not H:
        r=chart.save_chart(s,app_id=W,name='Hours left by type',report_type=o['reportType'],extra={**fields('hours','How many hours all employees together have left of each type that is taken by the hour.'),'sourceType':1}); h=r if isinstance(r,str) else r.get('reportId') or r.get('id') or r.get('data'); print('hours chart',h)
        json.dump(p,open(f'{FIX}/backup/page.{P}.{now():%d%H%M%S}.json','w'),ensure_ascii=False)
        comps=copy.deepcopy(p['components']); d=next(c for c in comps if c.get('value')==C); d['web']['layout'].update(x=12,w=21)
        n=copy.deepcopy(d); n.pop('id',None); n.update(value=h,name='Hours left by type',config={**(d.get('config') or {}),'objectId':uuid.uuid4().hex}); 
        if 'valueExtend' in n: n['valueExtend']=h
        n['web']['layout'].update(x=33,w=15); comps.insert(comps.index(d)+1,n)
        pg.save_page(s,P,version=p['version'],components=comps,adjust_screen=bool(p.get('adjustScreen')),config=p.get('config') or {},url_params=p.get('urlParams') or [])
        change_log(kind='chart',id=C,name='Days left by type',finding='HR-G5',lane='hr',what='only types counted in days (the trial with two colours was taken back)',before=f'fixes/backup/chart.{C}.json')
        change_log(kind='new chart',id=h,name='Hours left by type',finding='HR-G5',lane='hr',what='types counted in hours, beside Days left by type on Time Off Overview; that chart is narrower now',before='did not exist')
    print([(c.get('name'),{k:c['web']['layout'][k] for k in 'xywh'}) for c in pg.get_page(s,P)['components']])
finally: unlock(C)
