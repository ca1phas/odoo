from fixlib import *
from fixlib import _ws
F='PRJ-B11'; S='6b2e3561bb0a1fd6d9c6ec30'; E_='6b2e3561bb0a1fd6d9c6ec31'; CN='6b2e3561bb0a1fd6d9c6ec32'
w=Flow('6ab2d6a0a2c872a5c1408ae6',F,'sales2')
try:
    src=w.id('Get the orders as they were')
    for n in ('What to tell the presser','What to tell past a hundred'):
        t=w.code(n); print(n,t.count("'products are invoiced on delivered quantities and nothing more has been delivered.'"),[i['name'] for i in w.d(n)['inputDatas']])
    def ch(d):
        a="'products are invoiced on delivered quantities and nothing more has been delivered.'"; k=d['code'].count(a); assert k>=1
        d['code']=d['code'].replace(a,"'products are invoiced on delivered quantities and nothing more has been delivered' + period + '.'")
        b="var lines = list(input.lines)"; assert d['code'].count(b)==1
        d['code']=d['code'].replace(b,"var period = list(input.period).some(text) ? ', or no hours are left to bill in the Timesheets Period' : '';\n"+b)
        d['inputDatas'].append({'name':'period','value':f'${src}-{S}$'})
    for n in ('What to tell the presser','What to tell past a hundred'):
        if "nothing more has been delivered.'" in w.code(n): w.set(n,ch)
    w.publish(['What to tell'],'the message also names the Timesheets Period when one was chosen')
except BaseException:
    import traceback; traceback.print_exc(); w.drop()
o=Sheet('Orders',F,'sales2'); b=o.button('Create Invoice'); bk=o._backup('buttons',o.buttons()); old={x['btnId']:x for x in o.buttons()}
if S not in json.dumps(b['writeControls']):
    d=copy.deepcopy(b); d['writeControls']+=[{'controlId':S,'type':2,'defsource':''},{'controlId':E_,'type':2,'defsource':''}]
    r=_ws.save_button(s,o.id,d,app_id=APP); n=o.button('Create Invoice')
    print({k:(b[k],n[k]) for k in b if b[k]!=n[k]}); print('others changed',[x['name'] for x in o.buttons() if old.get(x['btnId'])!=x and x['btnId']!=b['btnId']])
    change_log(kind='button',id=b['btnId'],name='Orders: Create Invoice',finding=F,lane='sales2',what='its window also asks for the Timesheets Period',before='',backup=bk)
def it(cid,dt,ft,vals=(),splice=1,dyn=()): return {'controlId':cid,'dataType':dt,'spliceType':splice,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':(vals[0] if vals else ''),'values':list(vals),'minValue':'','maxValue':'','isAsc':False,'dynamicSource':list(dyn),'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
def g(items): return {'controlId':'','dataType':1,'spliceType':2,'filterType':0,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':True,'groupFilters':items,'emptyRule':0}
def ctl(*ids): return [{'isCustom':False,'controlId':i,'childControlIds':[],'permission':[],'type':'','value':''} for i in ids]
have={x['name'] for x in o.rules()}
def rule(name,typ,flt,items):
    if name not in have: o.save_rule({'name':name,'type':typ,'checkType':0,'hintType':0,'filters':flt,'ruleItems':items},name)
rule('The hours to bill are asked only when there are some',0,[g([it(CN,37,2,['0'])])],[{'type':2,'message':'','controls':ctl(S,E_)}])
rule('The hours to bill need both dates',0,[g([it(S,15,8)]),g([it(E_,15,8)])],[{'type':5,'message':'','controls':ctl(S,E_)}])
rule('The hours to bill end on or after their first day',1,[g([it(E_,15,35,(),1,[{'rcid':'','cid':S,'staticValue':'','isAsync':False}])])],[{'type':6,'message':'The end date must be on or after the start date.','controls':ctl(E_)}])
for x in o.rules():
    if x['name'].startswith('The hours to bill'): print(x['ruleId'],x['name'],[(c['filterType'],c['values'],c['dynamicSource']) for f in x['filters'] for c in f['groupFilters']])
