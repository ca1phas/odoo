from lc import *
from crmnew import cond
W=open('lc_b25.id').read().strip(); FID=open('lc_b25_field.id').read().strip(); A='6b2a00a43c113f17705ed4d8'
f=Flow(W,'MASTER-B25','master')
try:
    st=next(i for i,r in f.nodes.items() if r['type']==START)
    c=[[cond(st,0,A,'Attribute',29,'32',(),'',1),cond(st,0,FID,'Made on the Form (Service)',36,'30',(),'')]]
    f.set(st,{'operateCondition':c}); d=f.d(st); print(d.get('triggerId'),d.get('appId'),[[(x['filedValue'],x['conditionId']) for x in g] for g in d['operateCondition']])
    f.publish(['A value is made without the form'],'starts on the tick that only the form sets, not on fields that another workflow fills in at the same moment')
except BaseException: f.drop(); raise
