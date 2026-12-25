from fixlib import *
import sys
MR=ws_id('Maintenance Requests'); w=Sheet('Maintenance Requests','SVC-B4','service'); have={c['controlName']:c['controlId'] for c in w.controls}
N1,N2='Repeats from (Service)','Repeats to (Service)'
if N1 not in have:
    b=w.c('Scheduled End'); new=[]
    for n,a,d in ((N1,'x_repeat_from','When this work was planned, or done when it had no date: the next one is counted from here.'),(N2,'x_repeat_to','The end that goes with it.')):
        c={k:copy.deepcopy(v) for k,v in b.items() if k not in('controlId','lastEditTime','deleteTime','row','col','sectionId')}; c.update(controlName=n,alias=a,desc=d,fieldPermission='011',row=9999); c['advancedSetting']={k:v for k,v in c['advancedSetting'].items() if k not in('defaulttype','defaultfunc','defsource')}; new.append(c)
    have.update(w.add(new,'where a repeating request counts its next date from'))
FR,TO=have[N1],have[N2]; SD,SE='6b201b64a62994a5e39a4518','6b2b5ebbbb0a1fd6d9c3636d'
f=Flow('6b291f69e4b29d3f7dd68b97','SVC-B4','service'); ST='6b291f69e4b29d3f7dd68b91'; SYS='5d39140d381d42d20db0c4da'
def cond(nid,nname,nt,act,fid,fname,ft,cid,vals=()): return {'nodeId':nid,'nodeName':nname,'nodeType':nt,'appType':1,'actionId':act,'filedId':fid,'filedValue':fname,'sourceType':0,'advancedSetting':{},'filedTypeId':ft,'enumDefault':0,'conditionId':cid,'value':None,'conditionValues':list(vals)}
def fld(fid,node,nn,vid,vn,nt,at,app=''): return {'fieldId':fid,'type':16,'enumDefault':0,'nodeId':node,'nodeName':nn,'nodeAppId':app,'nodeAppType':at,'nodeTypeId':nt,'fieldValueId':vid,'fieldValueName':vn,'fieldValueType':'16','fieldValue':'','sureNodeId':node}
try:
    f.add(ST,BRANCH,'Has it a scheduled date?',extra={'gatewayType':2}); p=[i for i in f.nodes if i in f.added and f.nodes[i]['type']==PATH]
    f.set(p[0],{'name':'Yes, it has','operateCondition':[[cond(ST,'A request is done',0,None,SD,'Scheduled Date',16,'7')]]}); f.set(p[1],{'name':'No date'})
    print('cond read back',[(c['conditionId'],c['filedTypeId']) for c in f.d(p[0])['conditions'][0]])
    a=f.add(p[0],ACTION,'It counts from its scheduled date',None,action='2',ws=MR)
    f.set(a,{'appId':MR,'actionId':'2','selectNodeId':ST,'fields':[fld(FR,ST,'A request is done',SD,'Scheduled Date',0,1,MR),fld(TO,ST,'A request is done',SE,'Scheduled End',0,1,MR)]})
    h=f.add(p[1],FORMULA,'An hour from now',None,action='101'); base=f.d('The next scheduled date')
    cfg={k:copy.deepcopy(v) for k,v in base.items() if k not in('id','name')}; cfg.update(formulaValue='+1h',fieldNodeId=SYS,fieldNodeName='System',fieldControlId='nowTime',fieldControlName='Current time',fieldAppType=100); f.set(h,cfg)
    b=f.add(h,ACTION,'It counts from now',None,action='2',ws=MR)
    f.set(b,{'appId':MR,'actionId':'2','selectNodeId':ST,'fields':[fld(FR,SYS,'System','nowTime','Current time',100,100),fld(TO,h,'An hour from now','date_fx_id','Result',9,11)]})
    br=[i for i in f.nodes if i in f.added and f.nodes[i]['type']==BRANCH][0]
    r=f.add(br,SEARCH,'The request now',None,action='406',ws=MR)
    f.set(r,{'appId':MR,'actionId':'406','executeType':2,'isAdd':False,'fields':[],'filters':[{'spliceType':1,'conditions':[[cond(r,'The request now',7,'406','rowid','Record ID',2,'1',[{'nodeId':ST,'nodeName':'A request is done','nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0,'value':None,'type':None}])]]}]})
    for n,c,cn in (('The next scheduled date',FR,N1),('The next scheduled end',TO,N2)): f.set(n,{'fieldNodeId':r,'fieldNodeName':'The request now','fieldControlId':c,'fieldControlName':cn})
    n=f.add('Days from it to the End Date',FORMULA,'Days from the End Date to it',None,action='104')
    b=f.d('Days from it to the End Date'); cfg={k:copy.deepcopy(v) for k,v in b.items() if k not in('id','name')}; cfg['startTime'],cfg['endTime']=copy.deepcopy(b['endTime']),copy.deepcopy(b['startTime']); f.set(n,cfg)
    def ch(d):
        i=d['code'].index('// HAP'); d['code']=d['code'][:i]+"""var past=parseFloat(s(input.past));
// HAP's day difference counts both ends: the End Date itself gives 1; with a time on that day it gives 0, and so does the difference the other way round
output={go:(forever||left>=1||past===0)?'1':'0'};"""
        d['inputDatas']=d['inputDatas']+[{'name':'past','value':'$%s-number_fx_id$'%n,'type':None,'nodeId':''}]
        if 'zz' in sys.argv: d['code']+="\nif(/ZZ/.test(s(input.name))) throw new Error('left='+s(input.left)+' past='+s(input.past)+' go='+output.go);"; d['inputDatas']+=[{'name':'name','value':'$'+ST+'-6b201b64a62994a5e39a450d$','type':None,'nodeId':''}]
    f.set('Within the End Date?',ch)
    f.show(); print(f.check())
    if 'go' in sys.argv: f.publish([f.nodes[i]['name'] or 'x' for i in f.added]+['The next scheduled date','The next scheduled end','Days from it to the End Date','Within the End Date?'],'A next job on the End Date itself is planned whatever its time; a request without a date plans the next one from now')
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
