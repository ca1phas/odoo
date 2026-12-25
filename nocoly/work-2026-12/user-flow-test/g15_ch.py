from fixlib import *
from hap_cli.core import page,chart
import uuid
P='6abcad28bd1c7ff41152f308'; T='6aad0f727d58b0f4493141c4'; INV='6b2e3023ee32e0febcf527fc'; TG='6aad0f72bd43f55762c7580e'; NM='6aad0f72bd43f55762c7580a'
x=json.load(open('g15_chart.json')); b={k:copy.deepcopy(v) for k,v in x.items() if k not in('controls','account','createdDate','views','auth','name','desc','reportType','appId','appType','id','reportId','sourceDto')}
DESC='What each sales team invoiced this month, next to its invoicing target. Teams with a target or with invoices only.'
b['desc']=DESC; b['sorts']=[]
b['xaxes'].update(controlId=NM,cid=NM,c_Id=NM,controlName='Sales Team',cname='Sales Team',controlType=2,dataSource='',relationControl=None)
y=b['yaxisList'][0]; mk=lambda i,n:{**copy.deepcopy(y),'controlId':i,'controlName':n}
b['yaxisList']=[mk(INV,'Invoiced This Month'),mk(TG,'Invoicing Target')]
f={k:v for k,v in b['filter'].items() if k not in('filterId','filterControls','conditions','filterName')}; f['viewId']='6aad0f727d58b0f4493141c8'
f['conditions']={'logic':'or','items':[{'field':TG,'op':'gt','value':'0','dataType':8},{'field':INV,'op':'ne','value':'0','dataType':8}]}; f['items']=f['conditions']['items']; f['logic']='or'
b['filter']=f
if not os.path.exists('g15ch.id'):
    r=chart.save_chart(s,app_id=T,name='Invoiced This Month by Sales Team',report_type=1,extra=b,worksheet_id=T,owner_app_id=APP,page_id=P,source_type=chart.CHART_SOURCE_CUSTOM_PAGE); r=r.get('data',r); i=r.get('reportId') or r.get('id'); print(i,'' if i else r); open('g15ch.id','w').write(i)
i=open('g15ch.id').read(); g=chart.get_chart(s,i,page_id=P); g=g.get('data',g); print(g['name'],g['xaxes']['controlName'],[q['controlName'] for q in g['yaxisList']],json.dumps([{k:c.get(k) for k in('controlId','dataType','spliceType','filterType','value','isGroup')} for c in g['filter'].get('filterControls') or []]))
def get(): d=page.get_page(s,P); return d.get('data',d)
d=get(); assert d['version']==json.load(open(f'fixes/backup/page_{P}.json'))['version'],'page changed'
if i not in {c.get('value') for c in d['components']}:
    tpl=[c for c in d['components'] if c['type']==1][0]; c=copy.deepcopy(tpl); c.pop('id',None); c.update(value=i,valueExtend=i,config={**(tpl.get('config') or {}),'objectId':uuid.uuid4().hex},name='Invoiced This Month by Sales Team',reportDesc=DESC); c['web']['layout']={**c['web']['layout'],'x':0,'y':22,'w':48,'h':14}
    v=[z for z in d['components'] if z['type']==5][0]; v['web']['layout']['y']=36; d['components'].append(c)
    r=page.save_page(s,P,version=d['version'],components=d['components'],adjust_screen=d['adjustScreen'],url_params=d['urlParams'],config=d['config'],owner_app_id=APP); print(json.dumps(r,ensure_ascii=False)[:150])
    change_log(kind='page',id=P,name='Sales Manager Dashboard',finding='CRM-G15',lane='crm',what='new chart Invoiced This Month by Sales Team; the opportunity list moved below it',backup=f'page_{P}.json')
g=get(); print(g['version'],[(c['type'],(c.get('name') or '')[:30],c['web']['layout']['y'],c['web']['layout']['h']) for c in g['components']])
