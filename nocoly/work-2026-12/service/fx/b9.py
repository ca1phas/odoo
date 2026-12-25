import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
TW,MW=ws_id('Tasks'),ws_id('Milestones'); MIL='6b292068ee32e0febcef70fd'; ST='6b2a8875becccd95cf70d161'; NOW='6b2a887fbecccd95cf70d283'; PR='6b2a8882becccd95cf70d487'
def cond(nid,nname,nt,act,fid,fname,ft,cid,vals=()): return {'nodeId':nid,'nodeName':nname,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':fname,'sourceType':0,'advancedSetting':{},'filedTypeId':ft,'enumDefault':0,'conditionId':cid,'value':None,'conditionValues':list(vals)}
def val(n,nn,nt,act): return {'nodeId':n,'nodeName':nn,'nodeType':nt,'appType':1,'actionId':act,'controlId':'rowid','controlName':'Record ID','sourceType':0,'value':None,'type':None}
f=Flow('6b2a8874becccd95cf70d160','PRJ-B9','service')
try:
    base=f.d('No project, no stage'); clr=copy.deepcopy(base['fields']); clr[0].update(fieldId=MIL,alias=Sheet('Tasks').c(MIL).get('alias') or '')
    def clear(after,name):
        a=f.add(after,ACTION,name,None,action='2',ws=TW); f.set(a,{'appId':TW,'actionId':'2','selectNodeId':ST,'fields':copy.deepcopy(clr)}); return a
    def branch(after,name,yes,c,no):
        was=set(f.nodes); f.add(after,BRANCH,name,extra={'gatewayType':2}); p=[i for i in f.nodes if i not in was and f.nodes[i]['type']==PATH]
        f.set(p[0],{'name':yes,'operateCondition':[[c]]}); f.set(p[1],{'name':no}); return p[0]
    # moved to another project
    q=f.add('6b2a8889becccd95cf70da2e',SEARCH,"Its milestone, if another project's",None,action='406',ws=MW)
    f.set(q,{'appId':MW,'actionId':'406','executeType':2,'isAdd':False,'fields':[],'filters':[{'spliceType':1,'conditions':[[
        cond(q,"Its milestone, if another project's",7,'406','6b292068ee32e0febcef70fe','Tasks',29,'33',[val(ST,'A task is made or moved',0,None)]),
        cond(q,"Its milestone, if another project's",7,'406','6b29200d60452c88e554abfe','Project',29,'34',[val(PR,'Its project',7,'406')])]]}]})
    p=branch(q,"Is its milestone another project's?","Another project's milestone",cond(q,"Its milestone, if another project's",7,'406','rowid','Record ID',2,'7'),"Its own project's, or none")
    clear(p,'Out of the foreign milestone')
    # no project at all
    p=branch('6b2a887fbecccd95cf70d2b3','Does it have a milestone?','A milestone without a project',cond(NOW,'The task as it is now',7,'406',MIL,'Milestone',29,'31'),'It has none')
    clear(p,'No project, no milestone')
    f.show(); print(f.check())
    for i in f.added: print(f.nodes[i]['name'],json.dumps([ [(c['filedId'][-4:],c['conditionId'],[(v['nodeName'],v['controlId'][-5:]) for v in c['conditionValues']]) for c in g] for x in (f.d(i).get('filters') or [{'conditions':f.d(i).get('conditions') or []}]) for g in x['conditions']]), [(z['fieldId'][-4:],z['isClear']) for z in f.d(i).get('fields') or []])
    if 'go' in sys.argv: f.publish([f.nodes[i]['name'] for i in f.added],"a task that leaves its project leaves the milestone of that project too")
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
