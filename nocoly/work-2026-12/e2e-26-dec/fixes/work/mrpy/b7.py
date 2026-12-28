import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn,_clean
W='6b200e7b7550ca82e61f3b4e'; TR='6ac303825e337edf2bf1b7b4'; RN='6b2e82623c113f177064686d'; TURN='6b2e82f6becccd95cfdd0c0c'; ME_='$5d39140d381d42d20db0c4da-instanceId$'
CT='6b200ea17550ca82e61f3c6d'; CTN='The components transfer'
def ref(n,name,nt,act,cid,label,st=0): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'controlId':cid,'controlName':label,'sourceType':st}
def cond(n,name,nt,act,fid,label,ft,cid,vals=()): return {'nodeId':n,'nodeName':name,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':label,'sourceType':0,'filedTypeId':ft,'enumDefault':0,'conditionId':cid,'conditionValues':list(vals)}
A,B,C='Is it being reserved at this moment?','That reservation ends first','The next reservation may start'
def like():                                             # the step with which a reservation gives its turn back, as it stands in Inventory
    w='6afc6b3d13d72f8ee4cd4ee6'; r=[x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes'] if x['name']==C][0]
    d=_fn.get_node_detail(s,w,r['id'],r['type']); return _clean(d.get('data',d))
f=Flow(W,'E2E-MRP-B7',lane='mrpy')
try:
    gate=f.id('Yes: validate them'); assert f.nodes[CT]['name']==CTN
    n=f.add(gate,MANY,A,action='400',ws=TR)
    f.set(n,{'appId':TR,'appType':1,'actionId':'400','execute':True,'numberFieldValue':{'fieldValue':'1'},'filters':[{'spliceType':1,'conditions':[[cond(n,A,MANY,'400','rowid','Record ID',2,'9',[ref(CT,CTN,7,'406','rowid','Record ID')]),cond(n,A,MANY,'400',RN,'Reserving Now (Service)',2,'7')]]}]})
    x=f.add(n,SUB,B,ws=TR)
    f.set(x,{'appId':TR,'appType':1,'selectNodeId':n,'executeType':2,'subProcessId':TURN,'subProcessName':'Inventory Sub - one reservation of a transfer at a time','nextExecute':True,'fields':[{'fieldId':'run','type':2,'enumDefault':0,'fieldValue':ME_,'addType':0}],'executeAllCount':50000})
    y=f.add(x,SEARCH,C,action='421',ws=TR); l=like(); t=json.dumps({k:l[k] for k in('filters','fields')}); old=l['filters'][0]['conditions'][0][0]['nodeId']; l=json.loads(t.replace(old,y))
    c=l['filters'][0]['conditions'][0]; assert c[0]['filedId']=='rowid' and c[1]['filedId']==RN and len(c)==2, c
    c[0]['conditionValues']=[ref(CT,CTN,7,'406','rowid','Record ID')]
    f.set(y,{'appId':TR,'appType':1,'actionId':'421','executeType':2,'filters':l['filters'],'fields':l['fields']})
    f._read(); i=[r['id'] for r in f.rows].index(gate)
    for r in f.rows[i-3:i+7]: say('  '*r['depth']+'- '+r['name'],r['type_name'],r.get('action') or '')
    for z in(n,x,y):
        d=f.d(z); say(d['name'],'| run:',[q.get('fieldValue') or ('CLEAR' if q.get('isClear') else '') for q in d.get('fields') or []],'| where',[(q['filedValue'],q['conditionId'],[v.get('controlName') or v.get('value') for v in q.get('conditionValues') or []],[v.get('nodeName') for v in q.get('conditionValues') or []]) for g in d.get('filters') or [] for h in g['conditions'] for q in h],'| over',d.get('selectNodeId') and f.nodes[d['selectNodeId']]['name'],'| waits',d.get('nextExecute'),'| none found: go on',d.get('execute'),d.get('executeType'))
    dd=f.diff(quiet=True); say('differs:',list(dd)); ok,t=f.check(); say('valid',ok,'' if ok else t[:500])
    if 'publish' in sys.argv and ok: f.publish([A,B,C],'Produce All waits until a reservation that is at work on the components transfer has ended, and then lets Inventory validate it: pressed right after Confirm it was refused, "Nothing is reserved on this transfer"')
    else: f.drop()
except BaseException as e: say('NOT PUBLISHED:',repr(e)[:900]); f.drop()
