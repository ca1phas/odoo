import sys; GO='go' in sys.argv; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
S_=optkeys('Manufacturing Orders','State'); O=optkeys('Work Orders','Status'); T=optkeys('Transfer','Status') if 0 else None
MOS='6b200bba6833155b66a63a42'; PS,PE='6b2e2ee73c113f1770644892','6b2e2ee73c113f1770644893'
i=ctrls('Transfer'); i=i.get('data',i); tc=i['template']['controls']; st=[c for c in tc if c['controlId']=='6ac313b75e337edf2bf1ba0a'][0]; T={o['value']:o['key'] for o in st['options']}; ot=[c for c in tc if c['type']==29 and c.get('dataSource')=='6ac3228791143e1169ecc0aa'][0]; print(list(T),ot['controlName'],ot['controlId'])
def newflow(name,desc,finding,start):
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-n',name,'-a',APP,'--type','worksheet','-d',desc],capture_output=True,text=True)
    if r.returncode: raise Stop(r.stdout+r.stderr)
    d=json.loads(r.stdout); wid=d.get('id') or d.get('processId') or d['data']['id']; say('created',wid); f=mk(wid,finding); stp=next(i for i,x in f.nodes.items() if x['type']==START)
    c=json.loads(json.dumps(start).replace('START_ID',stp)); _fn.save_node(s,wid,stp,START,{'returns':[],'appType':1,**c},name=start.get('name') or 'Start'); f._read(); f.st=stp; return f
def mk(wid,finding):
    f=Flow.__new__(Flow); f.wid=wid; f.finding=finding; f.lane='mrp'; f.info=wf_info(wid); f.before={}; f.added=set(); f.replaced=set(); f.backup='new'; lock(wid,finding,'mrp'); f._read(); f.st=next(i for i,x in f.nodes.items() if x['type']==START); return f
def many(f,after,name,ws,conds,fields):
    n=f.add(after,MANY,name,action='412',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'412','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,name,MANY,'412',*c) for c in conds]]}],'fields':fields}); return n
def fromnode(fid,typ,node,name,ntype,ctrl,cname,ws,act=''): return {'fieldId':fid,'type':typ,'enumDefault':0,'nodeAppType':1,'nodeAppId':ws,'nodeId':node,'sureNodeId':node,'nodeName':name,'nodeTypeId':ntype,'nodeActionId':act,'fieldValueId':ctrl,'fieldValueName':cname,'fieldValue':''}
def unplan(f,after,tn):
    return many(f,after,'Its work orders lose their planned times',WO,[(WF['mo'],'Manufacturing Order',29,33,[val(f.st,tn,0)]),(WF['status'],'Status',11,1,[opt(O['Waiting Another Operation'],'Waiting Another Operation'),opt(O['Ready'],'Ready')])],[{'fieldId':PS,'type':16,'enumDefault':0,'isClear':True,'fieldValue':''},{'fieldId':PE,'type':16,'enumDefault':0,'isClear':True,'fieldValue':''}])
def finish(f,name,what):
    f.show(); ok,t=f.check(); print(ok,t[-200:].replace('\n',' '))
    r=_wf.publish(s,f.wid,True); print('published',r.get('isPublish'),r.get('processWarnings'),r.get('errorNodeIds')); unlock(f.wid); change_log(kind='new workflow',id=f.wid,name=name,finding=f.finding,lane='mrp',what=what,before='')
if __name__=='__main__' and GO:
    N='Manufacturing - A new start moves the transfers of an order'; tn='The start of an order being made is changed'
    f=newflow(N,'When the start of a confirmed order is changed, its open transfers take the new date and its work orders lose their planned times.','MRPB-G2',{'name':tn,'appId':MO,'triggerId':'4','assignFieldIds':[MOS],'operateCondition':[[cond('START_ID',tn,0,'','6b200bba6833155b66a63a39','State',11,1,[opt(S_['Confirmed'],'Confirmed'),opt(S_['In Progress'],'In Progress')]),cond('START_ID',tn,0,'',MOS,'Start',16,7)]]})
    a=many(f,f.st,'Its open transfers take the new date',ws_id('Transfer'),[('6ac313b75e337edf2bf1ba09','Source Document',2,1,[val(f.st,tn,0,'6b200bba6833155b66a63a38','Reference')]),(ot['controlId'],ot['controlName'],29,33,[val(f.st,tn,0,'6b200bba6833155b66a63a47','Operation Type')]),('6ac313b75e337edf2bf1ba0a','Status',11,2,[opt(T['Done'],'Done'),opt(T['Cancelled'],'Cancelled')])],[fromnode('6ac313b75e337edf2bf1ba07',16,f.st,tn,0,MOS,'Start',MO)])
    unplan(f,a,tn); finish(f,N,'a new start of a confirmed order moves its open transfers and clears its plan')
