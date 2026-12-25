# PRJ-B19 (c): a project made with Copy starts in the first stage (Odoo: stage_id is not copied); one made from a template keeps the template's stage
from lc import *
PR=ws_id('Projects'); PS=ws_id('Project Stages'); STG='6b29205d3c113f17705e933c'; CP='6b2dfc484c38d63d3e83ccff'; ACT='6b2920043c113f17705e9325'; SEQ='6b2920043c113f17705e9323'
f=Flow('6b2acc95ffa867db91a0d099','PRJ-B19','project')
try:
    st=f.id('A project is made from a template'); up=f.id('It is set up as the template')
    q=f.add(up,SEARCH,'The first stage of all',action='406',ws=PS)
    c={'nodeId':q,'nodeName':'The first stage of all','nodeType':7,'appType':1,'actionId':'406','filedId':ACT,'filedValue':'Active','filedTypeId':36,'enumDefault':0,'conditionId':'29','conditionValues':[]}
    f.set(q,{'appId':PS,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[c]]}],'sorts':[{'controlId':SEQ,'isAsc':True}]})
    had=set(f.nodes); b=f.add(q,BRANCH,'Was it made with Copy?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]; assert len(ps)==2,ps
    con=[[{'nodeId':st,'nodeName':'A project is made from a template','nodeType':0,'appType':1,'actionId':'','filedId':CP,'filedValue':'Is a copy (Service)','filedTypeId':36,'enumDefault':0,'conditionId':'29','conditionValues':[]},
          {'nodeId':q,'nodeName':'The first stage of all','nodeType':7,'appType':1,'actionId':'406','filedId':'rowid','filedValue':'Record ID','filedTypeId':2,'enumDefault':0,'conditionId':'7','conditionValues':[]}]]
    f.set(ps[0],lambda d:d.update(name='Yes, with Copy',operateCondition=con,conditions=con)); f.set(ps[1],lambda d:d.update(name='No, from a template',operateCondition=[],conditions=[]))
    u=f.add(ps[0],ACTION,'It starts in the first stage',action='2',ws=PR)
    f.set(u,{'appId':PR,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':STG,'type':29,'enumDefault':1,'nodeAppType':1,'nodeAppId':PS,'nodeId':q,'sureNodeId':q,'fieldValueId':'rowid','nodeName':'The first stage of all','fieldValueName':'Record ID','nodeTypeId':7,'nodeActionId':'406'}]})
    f.show()
    d=f.d(q); print(json.dumps({k:d.get(k) for k in ('filters','sorts','executeType','relation')},ensure_ascii=False)[:900])
    print(json.dumps([[(x['filedValue'],x['conditionId'],x['nodeName']) for x in g] for g in f.d(ps[0])['conditions']])); print([ (x['fieldId'],x.get('nodeName'),x.get('fieldValueName')) for x in f.d(u)['fields'] if x.get('fieldId')==STG or x.get('nodeName')])
    json.dump(dict(q=q,b=b,ps=ps,u=u),open('lc_2.json','w'))
except BaseException: f.drop(); raise
import pickle; pickle.dump({k:v for k,v in f.__dict__.items()},open('lc_2.pkl','wb'))
