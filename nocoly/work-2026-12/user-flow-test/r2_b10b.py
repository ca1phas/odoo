from fixlib import *
import copy
W='6ab22767a2c872a5c139db77'
undo(W,'6b2ac52bfde3866cd87140c0')
f=Flow(W,'CRM-B10','crm')
try:
    st=f.id('Meeting Activity'); cr=f.id('Create Calendar Event'); mk=f.id('Mark Calendar Event Created')
    cd=f.d(cr); md=f.d(mk)
    b=f.add(st,BRANCH,'Is it for the whole day?',extra={'gatewayType':2,'moveType':1})
    p=[r['id'] for r in f.rows if r['type']==PATH]; f.show(); print(p)
    con=[[{'nodeId':st,'nodeName':'Meeting Activity','nodeType':0,'appType':1,'actionId':'','filedId':'6ab2102be43d174ab375482a','filedValue':'All Day','filedTypeId':36,'enumDefault':0,'conditionId':'30','conditionValues':[]}]]
    first=[x for x in p if f.nodes[x].get('nextId')==cr] or [p[0]]
    a=first[0]; o=[x for x in p if x!=a][0]
    f.set(a,lambda d:d.update(name='No, it has hours',operateCondition=con,conditions=con)); f.set(o,lambda d:d.update(name='Yes',operateCondition=[],conditions=[]))
    n=f.add(o,ACTION,'Create an all-day event',action='1',extra={'appType':43})
    print('new',n,{k:v for k,v in f.d(n).items() if k in('appType','actionId')}, [x['fieldId'] for x in f.d(n).get('fields',[])])
    def ch(d):
        d['fields']=copy.deepcopy(cd['fields'])
        x=[x for x in d['fields'] if x['fieldId']=='is_all_day'][0]
        x.update(nodeId='',fieldValueId='',nodeAppId='',nodeAppType=0,sureNodeId='',nodeName='',fieldValueName='',sourceType=None,fieldValue='1')
        d['actionId']='1'; d['appType']=43
    f.set(n,ch)
    m=f.add(n,ACTION,'Note that the event is made',action='2',ws=ws_id('Activities'))
    f.set(m,lambda d:d.update(selectNodeId=md['selectNodeId'],fields=copy.deepcopy(md['fields'])))
    f.show(); f.diff()
    f.publish([f.nodes[i]['name'] for i in f.added]+['No, it has hours','Yes'],'a whole-day meeting gets an all-day event')
except BaseException as e: print('ERR',repr(e)[:600]); f.drop()
