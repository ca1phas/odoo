from fixlib import *; from fixlib import _keys
from hap_cli.core import chart
W=ws_id('Task Stage Changes'); L=Sheet('Task Stage Changes'); ids=[L.c(n)['controlId'] for n in ('Project is a template (Service)','Task is a template (Service)')]
PG='6b2b7e5612653931378f7077'; g=lambda i:(lambda c:c.get('data',c))(chart.get_chart(s,i,page_id=PG))
for C,nm in (('6b2b7e5f1e8c1bff625dac64','Burndown'),('6b2b7e6f1e8c1bff625dad3b','Days in each stage')):
    lock(C,'PRJ-B22','service')
    try:
        o=g(C); assert o['name']==nm; fc=o['filter']['filterControls']
        if any(x['controlId'] in ids for x in fc): print(nm,'has it'); continue
        json.dump(o,open(f'{FIX}/backup/chart.{C}.json','w'),ensure_ascii=False)
        keys=('controlId','dataType','spliceType','filterType','dateRange','dateRangeType','value','values','minValue','maxValue','isAsc','dynamicSource','isGroup')
        items=[{**{k:x[k] for k in keys},'groupFilters':None} for x in fc]+[{**{k:fc[0][k] for k in keys},'controlId':i,'groupFilters':None} for i in ids]
        r=s.api_call('Worksheet','SaveWorksheetFilter',{'filterId':'','name':'','type':'','worksheetId':W,'appId':APP,'module':2,'items':items}); fid=(r.get('data') or r)['filterId']
        F={k:x for k,x in o['filter'].items() if k not in('filterControls','conditions','filterName')}; F['filterId']=fid
        chart.update_chart(s,report_id=C,app_id=W,worksheet_id=W,owner_app_id=APP,name=nm,extra={**{k:copy.deepcopy(x) for k,x in o.items() if k not in('controls','account','createdDate','views','name','data')},'filter':F})
        n=g(C); print(nm,[str(x)[:200] for x in _keys(o,n)][:12]); print([(x['controlId'][-6:],x['filterType'],x['values'],x['spliceType']) for x in n['filter']['filterControls']])
        assert len(n['filter']['filterControls'])==len(fc)+2
        change_log(kind='chart',id=C,name=nm,finding='PRJ-B22',lane='service',what='leaves out the lines of templates (project or task)',before=f'fixes/backup/chart.{C}.json')
    finally: unlock(C)
