"""Expenses Analysis: a page of charts in the group Expenses. Step by step, safe to run again (ids in work_hr/g6.json)."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from hap_cli.core import chart, page as pg
import uuid
J=f'{UAT}/work_hr/g6.json'; ids=json.load(open(J)) if os.path.exists(J) else {}
def keep(k,v): ids[k]=v; json.dump(ids,open(J,'w'),indent=1)
SEC='6b20b4961d1b1d1d415e5636'; w=Sheet('Expenses','HR-G6','hr'); W=w.id
def f(n): return w.c(n)
def o(n,*l): return [x['key'] for x in f(n)['options'] if x['value'] in l]
NOTREF=('Status',52,['Refused']); DUE=[('Status',51,['Posted','In Payment']),('Paid By',51,['Employee (to reimburse)'])]
CH={
 'To reimburse':dict(t=10,y='To Reimburse',where=DUE,desc='What the company still has to pay back to employees for posted expenses.',place=(0,3,12,6)),
 'Waiting for approval':dict(t=10,y='Total',where=[('Status',51,['Submitted'])],desc='The total of the expenses that were submitted and are not yet approved.',place=(12,3,12,6)),
 'Waiting to be posted':dict(t=10,y='Total',where=[('Status',51,['Approved'])],desc='The total of the expenses that are approved and not yet posted.',place=(24,3,12,6)),
 'All expenses':dict(t=10,y='Total',where=[NOTREF],desc='The total of all expenses, tax included. Refused expenses are left out.',place=(36,3,12,6)),
 'Expenses by month':dict(t=1,y='Total',x='Expense Date',grain=3,where=[NOTREF],desc='The total of the expenses per month, tax included, by expense date. Refused expenses are left out.',place=(0,9,24,11)),
 'Expenses by category':dict(t=16,y='Total',x='Category',where=[NOTREF],desc='The total of the expenses per category, tax included. Refused expenses are left out.',place=(24,9,24,11)),
 'Expenses by employee':dict(t=16,y='Total',x='Employee',where=[NOTREF],desc='The total of the expenses per employee, tax included. Refused expenses are left out.',place=(0,20,24,11)),
 'To reimburse by employee':dict(t=16,y='To Reimburse',x='Employee',where=DUE,desc='What the company still has to pay back to each employee.',place=(24,20,24,11)),
}
AX={'controlId':'','sortType':0,'particleSizeType':0,'rename':'','emptyType':0,'fields':None,'subTotal':False,'subTotalName':None,'showFormat':'4','displayMode':'text','controlName':'','controlType':0,'dataSource':'','options':[],'advancedSetting':None,'relationControl':None,'cid':'','cname':'','xaxisEmpty':False,'xaxisEmptyType':0,'c_Id':''}
PC={'enable':False,'type':2,'dot':'2','dotFormat':'1','roundType':2}
def cond(l): return [{'controlId':f(n)['controlId'],'dataType':11,'spliceType':1,'dateRange':0,'dateRangeType':0,'value':'','values':o(n,*v),'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'isGroup':False,'groupFilters':None,'filterType':t} for n,t,v in l]
def body(n,c,fid):
    y=f(c['y']); X=dict(AX)
    if c.get('x'): x=f(c['x']); X.update(controlId=x['controlId'],controlName=x['controlName'],controlType=x['type'],particleSizeType=c.get('grain',0),dataSource=x.get('dataSource') or '',advancedSetting={},cid=x['controlId'],cname=x['controlName'],c_Id=x['controlId'],sortType=1 if c.get('grain') else 0)
    Y={'controlId':y['controlId'],'controlName':y['controlName'],'controlType':y['type'],'normType':1,'rename':n,'dot':2,'magnitude':1,'fixType':1,'suffix':'RM ','roundType':2,'dotFormat':'0','emptyShowType':0,'showNumber':True,'thousandth':True,'hide':False,'ydot':2,'advancedSetting':{},'percent':PC}
    D={'isPerPile':False,'isPile':False,'isAccumulate':False,'accumulatePerPile':None,'isToday':False,'isLifecycle':False,'lifecycleValue':0,'contrastType':0,'fontStyle':1,'showTotal':False,'showTitle':True,'showLegend':False,'legendType':1,'showDimension':True,'showNumber':True,'showPercent':False,'showXAxisCount':0,'showChartType':1,'showPileTotal':True,'hideOverlapText':False,'showRowList':True,'showControlIds':[],'auxiliaryLines':[],'showOptionIds':[],'contrast':False,'colorRules':[],'percent':PC,'mergeCell':True,'previewUrl':None,'imageUrl':None,'xaxisEmpty':False,'xdisplay':{'showDial':True,'showTitle':False,'title':'','minValue':None,'maxValue':None},'ydisplay':{'showDial':True,'showTitle':False,'title':'','minValue':None,'maxValue':None,'lineStyle':1,'showNumber':None}}
    return {'desc':c['desc'],'xaxes':X,'yaxisList':[Y],'yreportType':None,'displaySetup':D,'filter':{'filterRangeId':f('Expense Date')['controlId'],'filterRangeName':'Expense Date','rangeType':0,'rangeValue':None,'today':True,'ignoreToday':False,'dynamicFilter':None,'customRangeValue':None,'startDate':'','endDate':'','filterId':fid},'sorts':[{y['controlId']:2}] if c['t']==16 else [],'formulas':[],'style':{'topStyle':'crown','valueProgressVisible':True} if c['t']==16 else {},'split':dict(AX),'splitId':'','summary':{'controlId':'','type':1,'name':'Total','number':True,'percent':False,'sum':0,'contrastSum':0,'contrastMapSum':0,'rename':''},'sourceType':1,'auth':1,'isPublic':True}
if 'page' not in ids:
    r=pg.create_page(s,APP,SEC,'Expenses Analysis',icon='sys_dashboard'); print(str(r)[:200]); d=r.get('data',r) if isinstance(r,dict) else r
    P=d if isinstance(d,str) else d.get('pageId') or d.get('workSheetId') or d.get('id'); keep('page',P); change_log(kind='new page',id=P,name='Expenses Analysis',finding='HR-G6',lane='hr',what='page of charts on Expenses, group Expenses',before='did not exist')
P=ids['page']; print('page',P)
for n,c in CH.items():
    if n in ids: continue
    r=s.api_call('Worksheet','SaveWorksheetFilter',{'filterId':'','name':'','type':'','worksheetId':W,'appId':APP,'module':2,'items':cond(c['where'])}); fid=(r.get('data') or r).get('filterId')
    r=chart.save_chart(s,app_id=W,name=n,report_type=c['t'],extra=body(n,c,fid)); rid=r if isinstance(r,str) else r.get('reportId') or r.get('id') or r.get('data'); keep(n,rid)
    b=chart.get_chart(s,rid); b=b.get('data',b); print(n,rid,b['reportType'],b['yaxisList'][0]['controlName'],b['xaxes']['controlName'],[(i['filterType'],len(i['values'])) for i in b['filter']['filterControls']])
    change_log(kind='new chart',id=rid,name=n,finding='HR-G6',lane='hr',what='on the page Expenses Analysis',before='did not exist')
i=pg.get_page(s,P)
if not i.get('components'):
    L=lambda p:{'x':p[0],'y':p[1],'w':p[2],'h':p[3],'minW':2,'minH':3}; M={'title':'','titleVisible':False,'visible':True,'layout':None}
    comps=[{'type':1,'value':ids[n],'valueExtend':ids[n],'worksheetId':W,'name':n,'reportType':c['t'],'showChartType':1,'config':{'objectId':uuid.uuid4().hex},'web':{'title':'','titleVisible':False,'visible':True,'layout':L(c['place'])},'mobile':dict(M)} for n,c in CH.items()]
    d=f('Expense Date')['controlId']
    fl={'name':'Expense date','global':True,'dataType':15,'filterType':17,'dateRangeType':3,'dateRange':0,'objectControls':[{'objectId':k['config']['objectId'],'type':1,'name':k['name'],'worksheetId':W,'controlId':d} for k in comps],'controlId':d,'values':[],'value':'','minValue':'','maxValue':'','advancedSetting':{'daterange':DR}} if (DR:=json.dumps([str(x) for x in (0,1,2,3,4,5,6,7,8,9,12,13,14,15,16,17)])) else {}
    r=s.api_call('Worksheet','SaveFiltersGroup',{'filtersGroupId':'','name':'','enableBtn':False,'appId':APP,'pageId':P,'filters':[fl]}); g=(r.get('data') or r).get('filtersGroupId'); keep('filter',g)
    comps.insert(0,{'type':6,'value':g,'web':{'title':'','titleVisible':False,'visible':True,'layout':L((0,0,48,3))},'mobile':dict(M)})
    cfg=dict(i.get('config') or {}); cfg.setdefault('webNewCols',48)
    r=pg.save_page(s,P,version=i.get('version') or 0,components=comps,adjust_screen=False,config=cfg); print(str(r)[:200])
    pg.update_page_config(s,P,desc='Expenses by month, category and employee, and what is still to be approved, posted and paid back.')
    b=pg.get_page(s,P); print(len(b['components']),b['desc'])
