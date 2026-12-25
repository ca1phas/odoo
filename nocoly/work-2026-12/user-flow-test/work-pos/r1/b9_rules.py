import sys; sys.path.insert(0,'.')
from fixlib import *
P=Sheet('POS Presets','POS-B9','pos'); O=Sheet('POS Orders','POS-B9','pos')
fee=P.rule('A service fee needs its type'); names={r['name'] for r in P.rules()}
def flt(src,**k):
    f=copy.deepcopy(src); f[0]['groupFilters'][0].update(k); return f
def item(t,ids,msg=''):
    return {'type':t,'isAll':False,'message':msg,'controls':[{'isCustom':False,'controlId':i,'childControlIds':[],'permission':[],'type':'','value':''} for i in ids]}
T=P.c('Manage Orders by Time')['controlId']; on=flt(fee['filters'],controlId=T); g=lambda n:P.c(n)['controlId']
def new(name,typ,f,items,check=0): return {'name':name,'type':typ,'checkType':check,'hintType':fee.get('hintType',0),'filters':f,'ruleItems':items,'disabled':False}
n='Time slots show when orders are managed by time'
if n not in names: P.save_rule(new(n,0,on,[item(1,[g(x) for x in('Slots per Interval','Interval (Minutes)','Days of Week','Work from','Work to')]),item(5,[g('Slots per Interval'),g('Interval (Minutes)')])]),'the settings of the time show only when they count')
n='Slots and minutes are above 0'
if n not in names:
    f=copy.deepcopy(on); a=f[0]['groupFilters'][0]
    groups=[]
    for x in('Slots per Interval','Interval (Minutes)'):
        h=copy.deepcopy(f[0]); h['spliceType']=2; b=copy.deepcopy(a); b.update(controlId=g(x),dataType=6,filterType=15,value='1',values=['1'] ); b['spliceType']=1; h['groupFilters']=[copy.deepcopy(a),b]; groups.append(h)
    P.save_rule(new(n,1,groups,[item(6,[g('Slots per Interval'),g('Interval (Minutes)')],'Slots per Interval and Interval (Minutes) must be at least 1.')],0),'no preset with 0 slots or minutes')
n='Preset time shows on an order that has one'
if n not in {r['name'] for r in O.rules()}:
    like=O.rule('A price list shows on an order'); r=json.loads(json.dumps({k:v for k,v in like.items() if k!='ruleId'}).replace(O.c('Pricelist')['controlId'],O.c('Preset Time')['controlId'])); r['name']=n
    f=r['filters'][0]; (f['groupFilters'][0] if f.get('groupFilters') else f)['dataType']=16; O.save_rule(r,'the time shows only on an order that has one')
for w in(P,O):
    for r in w.rules():
        if r['name'] in('Time slots show when orders are managed by time','Slots and minutes are above 0','Preset time shows on an order that has one'): print(r['name'],json.dumps([[(c['controlId'][-4:],c['filterType'],c['value'],c['values']) for c in f['groupFilters']] or f['filterType'] for f in r['filters']]),[(i['type'],len(i['controls']),i.get('message')) for i in r['ruleItems']])
