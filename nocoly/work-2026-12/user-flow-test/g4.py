from fixlib import *
f=Flow('6b2abd6cffa867db918b6045','CRM-G4','crm')
try:
    T='6aad0f727d58b0f4493141c4'; ACT='6aad0f72bd43f55762c75810'; LD='6aad111de43d174ab374fb5f'; TEAM='6aad117cbd43f55762c75870'
    br=f.id('Do they lead one? (none yet)'); i=[r['id'] for r in f.rows].index(br); no=[r for r in f.rows[i:] if r['type']==PATH and r['name']=='No'][0]['id']
    src=f.d('A team they lead (none yet)')
    n=f.add(no,SEARCH,'The first sales team',action='406',ws=T)
    c=[x for x in src['filters'][0]['conditions'][0] if x['filedId']==ACT][0]; c=copy.deepcopy(c); c.update(nodeId=n,nodeName='The first sales team')
    f.set(n,{'appId':T,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[c]]}],'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}]})
    b=f.add(n,BRANCH,'Is there a team at all?',extra={'gatewayType':2}); i=[r['id'] for r in f.rows].index(b); p=[r['id'] for r in f.rows[i:] if r['type']==PATH][:2]
    yes=copy.deepcopy(f.d([r['id'] for r in f.rows[[r['id'] for r in f.rows].index(br):] if r['type']==PATH and r['name']=='Yes'][0])['conditions']); yes[0][0].update(nodeId=n,nodeName='The first sales team')
    f.set(p[0],lambda d:d.update(name='Yes',operateCondition=yes,conditions=yes)); f.set(p[1],lambda d:d.update(name='No',operateCondition=[],conditions=[]))
    u0=copy.deepcopy(f.d('It takes the team they lead (none yet)')); fl=u0['fields']; fl[0].update(nodeId=n,sureNodeId=n,nodeName='The first sales team')
    u=f.add(p[0],ACTION,'It takes the first sales team',action='2',ws=LD)
    f.set(u,{'appId':LD,'appType':1,'actionId':'2','selectNodeId':u0['selectNodeId'],'executeType':u0.get('executeType',0),'fields':fl})
    print(json.dumps(fl)[:400]); f.show(); print(list(f.diff(quiet=True)))
    print(f.check())
    f.publish(['The first sales team','Is there a team at all?','Yes','No','It takes the first sales team',''],'a salesperson who is in no team: the opportunity takes the first active sales team')
except BaseException as e:
    print('ERR',repr(e)); f.drop()
