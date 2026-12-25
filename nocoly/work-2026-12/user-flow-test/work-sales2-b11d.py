from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
F='PRJ-B11'; L='6ab0c740e43d174ab37535b2'; O='6ab09897e43d174ab3752d7b'
PQ='6b2e356360452c88e55a58fb'; S='6b2e3561bb0a1fd6d9c6ec30'; E_='6b2e3561bb0a1fd6d9c6ec31'; od='6aed2d6fba9d7081028915be'
sub=open('work-sales2-b11.id').read()
_wf.rename_process(s,sub,'Sales Sub - The hours of a period on an order line','Works out what the hours of the chosen period make on an order line, before an invoice is made.')
r=_wf.publish(s,sub,True); i=wf_info(sub); print('sub',(r or {}).get('isPublish'),i['name'],i['status']); unlock(sub)
change_log(kind='new workflow',id=sub,name=i['name'],finding=F,lane='sales2',what='sums the hours of the chosen period not billed yet and writes what they make on the order line',before='(new)',after=i['version'])
# the draft of Invoice one order goes on
f=Flow.__new__(Flow); wid='6aed2d6aba9d708102891429'; f.wid=wid; f.finding=F; f.lane='sales2'; f.added=set(); f.replaced=set()
bk=json.load(open(sorted(__import__('glob').glob(f'fixes/backup/{wid}.*'))[-1])); f.info=bk['info']; f.before=bk['details']; f.backup=sorted(__import__('glob').glob(f'fixes/backup/{wid}.*'))[-1]; f._read()
f.set('No quantity of a period is left from before',{'execute':True}); f.set('Its lines billed by hours',{'execute':True})
def two(d):
    b=d['filters'][0]; assert len(d['filters'])==1 and len(b['conditions'])==1
    nid=b['conditions'][0][0]['nodeId']; nt=b['conditions'][0][0]['nodeType']; ac=b['conditions'][0][0]['actionId']
    x=copy.deepcopy(b); x['spliceType']=2
    b['conditions'][0].append(N.cond(nid,nt,PQ,'Quantity of the period (Service)',6,'8',[],ac)); x['conditions'][0].append(N.cond(nid,nt,PQ,'Quantity of the period (Service)',6,'10',[{'value':'0'}],ac)); d['filters']=[b,x]
for n in ('How many lines are there to invoice?','The lines to invoice','Its lines to invoice'):
    g=f.set(n,two); print(n,[(b['spliceType'],[(c['filedValue'],c['conditionId'],[v.get('value') or v.get('controlName') for v in c.get('conditionValues') or []]) for c in b['conditions'][0]]) for b in g['filters']])
def code(d):
    c=d['code']
    a='"disc", "combo"]'; assert c.count(a)==1; c=c.replace(a,'"disc", "combo", "period"]')
    a='var lines = [];\n'; assert c.count(a)==1
    c=c.replace(a,"var period = list(input.period);                            // what the hours of the chosen Timesheets Period make on a line (PRJ-B11); empty: all of it\nqtys = ids.map(function (x, k) { var p = text(period[k]); return p === '' || p === 'null' ? qtys[k] : p; });\n"+a); d['code']=c
    q=next(x for x in d['inputDatas'] if x['name']=='qty')['value']; q2=next(x for x in d['inputDatas'] if x['name']=='qty_2')['value']
    d['inputDatas']+=[{'name':'period','value':q.split('-')[0]+f'-{PQ}$'},{'name':'period_2','value':q2.split('-')[0]+f'-{PQ}$'}]
f.set('What goes on the invoice',code)
def dates(d):
    t=next(x for x in d['fields'] if x.get('alias')=='partner_id')
    for fid,cid,nm in (('6b2e3566ee32e0febcf5296b',S,'Timesheets Period: Start Date'),('6b2e3566ee32e0febcf5296c',E_,'Timesheets Period: End Date')):
        n={'fieldId':fid,'type':15,'nodeAppType':1,'nodeAppId':O,'fieldValueId':cid,'nodeName':t['nodeName'],'fieldValueName':nm,'fieldValueType':15,'nodeId':od,'nodeTypeId':7,'nodeActionId':'406','sureNodeId':od}
        d['fields']=[x for x in d['fields'] if x['fieldId']!=fid]+[n]
g=f.set('Make the invoice',dates); print([(x['fieldId'],x['fieldValueName'],x['nodeId']) for x in g['fields'] if x['fieldId'].startswith('6b2e3566')])
c=f.add('What the hours of the period make on each',ACTION,'Forget the period',action='2',ws=O)
f.set(c,{'appId':O,'appType':1,'actionId':'2','selectNodeId':od,'fields':[{'fieldId':S,'type':15,'isClear':True},{'fieldId':E_,'type':15,'isClear':True}]})
print(f.diff().keys()); print(f.check()[1][:300])
