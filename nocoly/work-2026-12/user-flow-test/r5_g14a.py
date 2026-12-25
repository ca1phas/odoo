from fixlib import *
from hap_cli.core import chart
import uuid
P='6b2bab9612653931378f72cc'; L=ws_id('Leads'); w=Sheet('Leads'); base=json.load(open('r5_chart.json')); ST='6aad117ce54d2a34fa4e5841'
DROP=('controls','account','createdDate','views','auth','name','desc','reportType','appId','appType','id')
def mk(name,desc,line,filt,cols=True,extra_y=None):
    b={k:copy.deepcopy(v) for k,v in base.items() if k not in DROP}; b['desc']=desc
    s_=json.dumps(b['pivotTable']['lines']).replace(ST,line); b['pivotTable']['lines']=json.loads(s_)
    b['sorts']=[{line:1}]+([{'ctime':2}] if cols else [])
    if not cols: b['pivotTable']['columns']=[]; b['pivotTable']['showLineTotal']=False
    if extra_y:
        y=copy.deepcopy(b['yaxisList'][1]); 
        y.update({'controlId':extra_y,'controlName':'Prorated Revenue','controlType':31,'rename':'Prorated revenue'}); b['yaxisList'].append(y)
        for k in ('lineSummary','columnSummary'):
            q=copy.deepcopy(b['pivotTable'][k]['controlList'][1]); q['controlId']=extra_y; b['pivotTable'][k]['controlList'].append(q)
    f={k:v for k,v in b['filter'].items() if k not in('filterId','filterControls','conditions','filterName')}; f['items']=filt; b['filter']=f
    r=chart.save_chart(s,app_id=L,name=name,report_type=8,extra=b,worksheet_id=L,owner_app_id=APP,page_id=P,source_type=chart.CHART_SOURCE_CUSTOM_PAGE)
    r=r.get('data',r); i=r.get('reportId') or r.get('id'); print(name,i, '' if i else json.dumps(r)[:400]); return i
F=base['filter']['filterControls']; V=[v for v in [w.view('Forecast')]][0]['filters']; V=[copy.deepcopy(x) for x in V]
if __name__=='__main__':
    out={}
    d='Open and won opportunities {}, by the month they came in, with the revenue expected.'
    out['Forecast by month']=mk('Forecast by month','Opportunities by the month they are expected to close, from this month on: the revenue expected, and the same multiplied by the probability.',w.c('Closing Month')['controlId'],V,False,w.c('Prorated Revenue')['controlId'])
    for n,t,x in (('Campaign','of each campaign','campaign'),('Source','from each source','source'),('Medium','that came through each medium','medium'),('Sales Team','of each sales team','sales team')):
        out['Pipeline by '+x]=mk('Pipeline by '+x,d.format(t),w.c(n)['controlId'],F)
    json.dump(out,open('r5_g14.json','w')); change_log(kind='charts',id=P,name='Pipeline Analysis',finding='CRM-G14',lane='crm',what='five new charts',steps=list(out.items()))
