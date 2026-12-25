from g11_wf import *
from fixlib import _fn
def inputs(d,trig):
    for i in d['inputDatas']:
        i['value']=i['value'].replace(OLD,NEW)
    d['inputDatas']=[i for i in d['inputDatas'] if i['name'] not in ('keys','today','mode')]
def fields(d):
    for x in d['fields']:
        if x['fieldId']==OLD: x['fieldId']=NEW
which=sys.argv[1]
if which=='1':
    f=Flow('6b2abf81fde3866cd86e5ba4','CRM-G11','crm'); st=f.rows[0]['id']
    try:
        f.set('The month it closes in',lambda d:d.update(formulaValue=f'CONCAT(YEAR(${st}-{D}$),"-",MONTH(${st}-{D}$))'))
        f.set('Which month?',lambda d:(inputs(d,st),d.update(code=C1)))
        f.set('Take the month of the date',fields); f.set('Take the month away',fields)
        f.publish(['The month it closes in','Which month?','Take the month of the date','Take the month away'],'fills Closing Month, which has the year, instead of Month')
    except BaseException: f.drop(); raise
else:
    f=Flow('6b2abf90fde3866cd86e7a00','CRM-G11','crm'); st=f.rows[0]['id']
    try:
        f.set(st,lambda d:d.update(assignFieldIds=[NEW],operateCondition=[]))
        f.set('The month it closes in',lambda d:d.update(formulaValue=f'CONCAT(YEAR(${st}-{D}$),"-",MONTH(${st}-{D}$))'))
        f.set('The last day of that month',lambda d:(inputs(d,st),d.update(code=C2)))
        b=f.id('Does the date change?'); had=set(f.nodes)
        _fn.add_node(s,f.wid,PATH,b,name=''); f._read()
        p=[i for i in f.nodes if i not in had]; f.show(); assert len(p)==1,p; f.added|=set(p)
        yes=f.d('Yes')['conditions']; c=copy.deepcopy(yes); c[0][0].update(filedId='clear',filedValue='clear')
        f.set(p[0],lambda d:d.update(name='It has no month any more',operateCondition=c,conditions=c))
        fld=copy.deepcopy(f.d('It closes on the last day of that month')['fields'][0]); fld.update(fieldValue='',isClear=True,fieldValueType='15')
        n=f.add(p[0],ACTION,'It has no closing date any more',action='2',ws=ws_id('Leads'))
        f.set(n,{'appId':ws_id('Leads'),'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[fld]})
        f.show()
        if sys.argv[2:]==['go']: f.publish(['The month is given','The month it closes in','The last day','It has no','Does the date'],'listens to Closing Month; a card moved to the column without a month loses its closing date')
        else: f.drop()
    except BaseException: f.drop(); raise
