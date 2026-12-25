import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/g2.py').read().split("if __name__")[0])
import base64 as _b
WK='6b2e2ee73c113f1770644894'; OPEN=[opt(O['Waiting Another Operation'],'Waiting Another Operation'),opt(O['Ready'],'Ready')]
M=Sheet('Manufacturing Orders','MRPB-G1','mrp'); M._backup('buttons',M.buttons()); tpl=M.button('Change Quantity')
base=json.loads(json.dumps(tpl['filters'])); one=base[0]['groupFilters'][0] if base[0].get('isGroup') else base[0]; print(len(base),one['filterType'],one['values'])
grp=lambda l:{**one,'controlId':'','dataType':1,'filterType':0,'spliceType':1,'values':[],'value':'','isGroup':True,'groupFilters':l}
stt={**one,'spliceType':1,'filterType':51,'values':[S_['Confirmed'],S_['In Progress']],'value':''}
num=lambda c,ft,v,sp=1:{**one,'controlId':c,'dataType':6,'filterType':ft,'spliceType':sp,'values':[],'value':v}
NW,NP='6b2ac73fbb0a1fd6d9c22c43','6b2e2eeb60452c88e55a57c5'
DEF={'Plan':([grp([stt]),grp([num(NW,13,'0')]),grp([num(NP,2,'0',2),num(NP,7,'',2)])],'Gives each open work order a start and an end: one after the other, in the hours of its work center and when that is free.'),
     'Unplan':([grp([stt]),grp([num(NP,13,'0')])],'Takes the planned start and end off the open work orders.')}
wids={}
for bn,(fl,desc) in DEF.items():
    if not any(b['name']==bn for b in M.buttons()):
        d={k:copy.deepcopy(v) for k,v in M.button('Check availability').items() if k not in('btnId','updateTime','updateAccountId')}; d.update(name=bn,desc=desc,filters=fl,workflowId='',worksheetId=M.id); _ws.save_button(s,M.id,d,app_id=APP); change_log(kind='button',id=M.button(bn)['btnId'],name='Manufacturing Orders: '+bn,finding='MRPB-G1',lane='mrp',what='new button',before='')
    b=M.button(bn); p=_ws.get_process_by_trigger_id(s,M.id,b['btnId']); p=p.get('data',p) if isinstance(p,dict) else p; p=p[0] if isinstance(p,list) else p; wids[bn]=p['id']; print(bn,b['btnId'],p['id'],[[x['filterType'] for x in g['groupFilters']] for g in b['filters']])
f=mk(wids['Unplan'],'MRPB-G1')
if len(f.nodes)==1: tn=f.nodes[f.st]['name']; unplan(f,f.st,tn); finish(f,'Manufacturing Orders: Unplan','takes the planned times off the open work orders')
unlock(f.wid)
f=mk(wids['Plan'],'MRPB-G1'); tn=f.nodes[f.st]['name']; assert len(f.nodes)==1, f.nodes
a=search(f,f.st,'Its open work orders',WO,[(WF['mo'],'Manufacturing Order',29,33,[val(f.st,tn,0)]),(WF['status'],'Status',11,1,OPEN)],[(WF['seq'],True),('ctime',True)],'400')
now={'nodeId':'5d39140d381d42d20db0c4da','nodeName':'System','nodeType':100,'appType':100,'actionId':'','controlId':'nowTime','controlName':'Current time','sourceType':0,'value':None,'type':None}
q=search(f,a,'Work planned for other orders',WO,[(WF['mo'],'Manufacturing Order',29,34,[val(f.st,tn,0)]),(WF['status'],'Status',11,1,OPEN+[opt(O['In Progress'],'In Progress')]),(PS,'Planned Start',16,7),(PE,'Planned End',16,18,[now])],[(PS,True)],'400')
c=search(f,q,'The work centers in use',ws_id('Work Centers'),[('6b200b63e65be97d24838557','Active',36,29)],[('ctime',True)],'400')
d=search(f,c,'The hours of the schedules',ws_id('Work Details'),[('6b2a77ec4c38d63d3e7f3f0f','Working Schedule',29,31)],[('ctime',True)],'400')
for n in (a,q,c,d):
    g=f.d(n); print(g['name'],g.get('numberFieldValue'),json.dumps(g['filters'])[:0]); f.set(n,lambda x:x.update(numberFieldValue={'fieldValue':'100','fieldNodeId':'','fieldControlId':''}))
k=f.add(d,CODE,'When can each run?',action='102'); src=open(f'{UAT}/tmp-mrp/plan.js').read()
ins=[('start',f'${f.st}-{MOS}$'),('now','$5d39140d381d42d20db0c4da-nowTime$'),('id',f'${a}-rowid$'),('center',f'${a}-{WK}$'),('minutes',f"${a}-{WF['exp']}$"),('busyCenter',f'${q}-{WK}$'),('busyFrom',f'${q}-{PS}$'),('busyTo',f'${q}-{PE}$'),('wc',f'${c}-6b2b5e9460452c88e556ed5b$'),('wcHours',f'${c}-6b2e2ee660452c88e55a57c3$'),('day',f'${d}-6b2a77ecbb0a1fd6d9c21ac0$'),('dayFrom',f'${d}-6b2a77ecbb0a1fd6d9c21ac2$'),('dayTo',f'${d}-6b2a77ecbb0a1fd6d9c21ac3$'),('daySchedule',f'${d}-6b2e2ee94c38d63d3e83fc89$')]
f.set(k,lambda x:x.update(code=src,inputDatas=[{'name':n,'value':v} for n,v in ins],maxRetries=1))
t={'start':'2026-12-28 09:00','now':'2026-12-25 10:00','id':'["1"]','center':'["A"]','minutes':'["30"]'}
r=_fn.test_code(s,f.wid,k,src,[{'name':n,'value':t.get(n,'')} for n,_ in ins],action_id='102'); print([(x['controlId'],x['value']) for x in r['data']['controls']])
yes=[[cond(k,'When can each run?',14,'102','any','any',2,1,[{'value':'1'}])]]
y,n=branch(f,k,'Is there a plan?','Yes',yes,'No')
note=f.add(n,CC,'No plan was made'); ol=Flow.__new__(Flow)
src_n=[z for z in json.load(open('tmp-mrp/live.json'))['6b29332bffa867db91e70a12']['nodes'] if z['name']=='The work center is blocked'][0]['d']
f.set(note,lambda x:x.update(**{kk:v for kk,v in src_n.items() if kk not in('name','flowNodeList','appList','controls','formulaMap','sendContent')},sendContent=f'${k}-say$'))
sp=f.add(y,SUB,'Each work order gets its times',ws=WO); f.set(sp,{'appId':WO,'appType':1,'selectNodeId':a,'executeType':2,'subProcessId':'','subProcessName':'Manufacturing Sub - A work order gets its planned times','nextExecute':True,'fields':[]})
U=f.d(sp)['subProcessId']; print('SUB',U); f.show(); json.dump(dict(plan=wids['Plan'],unplan=wids['Unplan'],sub=U,sp=sp,k=k),open('tmp-mrp/g1w.json','w'))
