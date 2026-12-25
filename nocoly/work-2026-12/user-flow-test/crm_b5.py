from crmnew import *
LD,STG,TEAM=ws_id('Leads'),ws_id('Stages'),'6aad117cbd43f55762c75870'
SF='6aad117ce54d2a34fa4e5841'; TMS='6aad104ae54d2a34fa4e581c'; FOLD='6aacb148e54d2a34fa4e403c'; SEQ='6aacb148e54d2a34fa4e403b'
f=newflow('CRM - An opportunity leaves a stage its new team does not have','When the sales team of an opportunity changes and its stage belongs to other teams only, the opportunity goes to the first stage its new team has.','CRM-B5',
 {'name':'The sales team is given or changed','appId':LD,'triggerId':'2','assignFieldIds':[TEAM],'operateCondition':[[cond('',0,TEAM,'Sales Team',29,'31',enum=1),cond('',0,SF,'Stage',29,'31',enum=1)]]})
st=f.st
def search(after,name,first):
    n=f.add(after,SEARCH,name,action='406',ws=STG)
    def grp(own):
        base=[cond(n,7,'rowid','Record ID',2,'1',[ref(st,0,SF,'Stage')],'406')] if first else [cond(n,7,FOLD,'Folded in Pipeline',36,'30',(),'406')]
        return [base+[cond(n,7,TMS,'Sales Teams',29,'33',[ref(st,0,TEAM,'Sales Team')],'406',2) if own else cond(n,7,TMS,'Sales Teams',29,'32',(),'406',2)]]
    cfg={'appId':STG,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':grp(False)},{'spliceType':2,'conditions':grp(True)}]}
    if not first: cfg['sorts']=[{'controlId':SEQ,'isAsc':True}]
    f.set(n,cfg); return n
a=search(st,'Its stage, when the team may use it',True)
b=f.add(a,BRANCH,'Does the team have this stage?',extra={'gatewayType':2})
p=[r['id'] for r in f.rows if r['type']==PATH]
no=[[cond(a,7,'rowid','Record ID',2,'8',(),'406')]]
f.set(p[0],lambda d:d.update(name='No',operateCondition=no,conditions=no)); f.set(p[1],lambda d:d.update(name='Yes',operateCondition=[],conditions=[]))
c=search(p[0],'The first stage the team has',False)
u=f.add(c,ACTION,'It goes to that stage',action='2',ws=LD)
f.set(u,{'appId':LD,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':SF,'type':29,'enumDefault':1,'nodeAppType':1,'nodeAppId':STG,'nodeId':c,'sureNodeId':c,'fieldValueId':'rowid','nodeName':'The first stage the team has','fieldValueName':'Record ID','nodeTypeId':7,'nodeActionId':'406'}]})
f.show(); print(f.check()[1][:500]); print(f.wid)
for n in (a,c): print(json.dumps([[ [ (x['filedValue'],x['conditionId'],[v.get('controlName') for v in x['conditionValues']]) for x in g] for g in q['conditions']] for q in f.det[n]['filters']]),f.det[n].get('sorts'))
