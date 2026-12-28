"""E2E-FIN-B3: the amount that Pay proposes follows the Payment Date.   python3 fixes/work/crmr_pay.py show | event | rules | back"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
w=Sheet('Invoices','E2E-FIN-B3','crmr')
PA,PD,ATP,DD,DA,HOW='6ab357f3bd43f55762240c96','6ab357f3bd43f55762240c97','6b15fb6fe65be97d24816678','6b15fb6fe65be97d24816679','6b15fb6fe65be97d2481667a','6b15fb6fe65be97d2481667c'
DUE,PS='6aa9f847e54d2a34fa4dfef6','6ab357f3bd43f55762240c93'; OPEN=[o['key'] for o in w.c(PS)['options'] if o['value']=='Not Paid'][0]
def x(cid,dt,ft,values=(),dyn=None,spl=1): return {'controlId':cid,'dataType':dt,'spliceType':spl,'filterType':ft,'dateRange':0,'dateRangeType':0,'value':'','values':list(values),'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[{'rcid':'','cid':dyn,'staticValue':'','isAsync':False,'type':0}] if dyn else [],'advancedSetting':{},'isGroup':False,'groupFilters':[],'emptyRule':0}
def grp(l,spl): return {'controlId':'','dataType':1,'spliceType':spl,'filterType':0,'dateRange':0,'dateRangeType':0,'value':'','values':[],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[],'advancedSetting':{},'isGroup':True,'groupFilters':l,'emptyRule':0}
EQ,NE,EMPTY,FILLED,AFTER,UNTIL=2,6,7,8,33,36
has=x(DD,15,FILLED); none=x(DD,15,EMPTY); late=x(PD,15,AFTER,dyn=DD); intime=x(PD,15,UNTIL,dyn=DD); unpaid=x(PS,11,EQ,[OPEN]); paid=x(PS,11,NE,[OPEN])
is_=lambda f: x(PA,6,EQ,dyn=f); isnt=lambda f: x(PA,6,NE,dyn=f)
def o(c): return dict(c,spliceType=2)
# the amount in the window is the one that is proposed for the Payment Date
SAME=[[is_(ATP),none],[is_(DUE),has,late],[is_(DA),intime,unpaid],[is_(ATP),has,paid]]
def event():
    import uuid
    def act(name,conds,field): return {'eventName':name,'filters':[{'valueType':'1','dataSource':None,'spliceType':'1','filterItems':[grp(conds,2)],'advancedSetting':None}],'actions':[{'actionType':'5','dataSource':None,'message':None,'actionItems':[{'controlId':PA,'childControlIds':None,'type':'','value':json.dumps([{'rcid':'','cid':field,'staticValue':'','isAsync':False,'type':0}]),'isAll':False}],'advancedSetting':None,'isAll':False}]}
    return [{'eventId':str(uuid.uuid4()),'eventType':'1','eventActions':[act('The discount is over on that day',[has,late,is_(DA),unpaid],DUE),act('The discount still counts on that day',[has,intime,is_(DUE),unpaid,x(DA,6,FILLED)],DA)]}]
a=sys.argv[1]
if a=='event': w.change({PD:{'advancedSetting':{'custom_event':json.dumps(event(),ensure_ascii=False)}}},'When the Payment Date is moved past the last discount day the full amount is proposed, and the other way round; an amount that somebody typed stays')
if a=='rules':
    r=w.rule('6b2c82053c113f177063572a'); r['filters']=[grp([x(PA,6,EMPTY)],2)]+[grp(g,2) for g in SAME]; w.save_rule(r,'Compared with the amount that is proposed for the Payment Date, not with the one for today')
    r=w.rule('6b2c8205ee32e0febcf44138'); keep=[g for g in r['filters'] if ATP not in json.dumps(g)]; assert len(keep)==len(r['filters'])-1; r['filters']=keep+[grp(g,2) for g in SAME]; w.save_rule(r,'Compared with the amount that is proposed for the Payment Date, not with the one for today')
    r=w.rule('6b1620dae65be97d24816d2a'); mark=[y for g in r['filters'] for y in g['groupFilters'] if y['controlId']==HOW][0]
    r['filters']=[grp([mark],1)]+[grp([o(y) for y in l],1) for l in ([isnt(ATP),has],[isnt(DUE),none,intime],[isnt(DA),none,late,paid],[isnt(ATP),none,unpaid])]; w.save_rule(r,'Compared with the amount that is proposed for the Payment Date, not with the one for today')
if a=='show':
    for i in ('6b1620dae65be97d24816d2a','6b2c82053c113f177063572a','6b2c8205ee32e0febcf44138'):
        r=w.rule(i); print(r['name'],json.dumps([(g['spliceType'],[(y['controlId'][-4:],'t%s'%y['filterType'],'s%s'%y['spliceType'],[v[:8] for v in y['values']],[z['cid'][-4:] for z in y['dynamicSource']]) for y in g['groupFilters']]) for g in r['filters']]))
    print('event now',(w.c(PD).get('advancedSetting') or {}).get('custom_event'))
