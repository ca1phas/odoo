from fixlib import *
from fixlib import _fn,_wf
import r5_new as N; N.LANE='sales2'
from r5_new import cond,ref,branch
def search(f,after,name,ws,conds):
    q=f.add(after,SEARCH,name,action='406',ws=ws)
    c=[cond(q,7,*x[:5],'406',x[5] if len(x)>5 else 0) for x in conds]
    f.set(q,{'appId':ws,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[c]}],'executeType':2}); return q
KEY='7d1c9e52-4b3a-5f86-a1d7-2e60c8b94f13'; O='6ab0c740e43d174ab37535b2'; M='6b29200d60452c88e554abf3'; PR='6b201ca6a62994a5e39a4650'; T='6b201cbb7b41a95eb722c2a8'
SI='6b2e29ac4c38d63d3e83f35b'; PC='6b2e29ac4c38d63d3e83f35d'; TT='6b2e2b1fbb0a1fd6d9c6e627'; TS='6b2b29543c113f17705ff2d3'
GP='6b2b40e03c113f177060736a'; UM='6b29205d3c113f17705e933e'; MC='6b2b927eee32e0febcf2ab38'; ST='6b29ff993c113f17705ed43f'
tid={k:'6b201cbbe65be97d2483'+v for k,v in dict(name='8925',project='8926',stage='8928',state='892a',users='892b',prio='892c',tags='892d',cust='8930',parent='8932',subs='8933',desc='8935').items()}
AH='6b201dcda62994a5e39a4782'; TM='6b292068ee32e0febcef70fd'; SL='6b2b297260452c88e5560594'; SO='6b2b297260452c88e5560596'; LW='6b2b297260452c88e5560598'; PW='6b2a88484c38d63d3e7f42fc'
f=Flow('6b2b4168ffa867db91f36f7f','PRJ-B21','sales2')
try:
    LINE=f.id('The order line'); ORD=f.id('Its order'); PRD=f.id('Its product'); WHAT=f.id('What does it make?'); NOW=f.id('The order line now'); TPL=f.id("The product's template"); THAT=f.id('That project'); MK=f.id('Make the task in that project')
    f.used={i for i,r in f.nodes.items() if r['type']==PATH}
    def val(node,cid,typ,ntype=7,action='406'): return {'fieldValueId':cid,'fieldValueType':typ,'nodeId':node,'sureNodeId':node,'nodeAppType':1,'nodeTypeId':ntype,'nodeActionId':action}
    # B10: status
    def st(d):
        for x in d['fields']:
            if x['fieldId']==ST: x['fieldValue']='1226836e-98bc-5e27-baca-517053d93e12'; return
        d['fields'].append({'fieldId':ST,'type':11,'enumDefault':0,'fieldValue':'1226836e-98bc-5e27-baca-517053d93e12'})
    f.set('Make the project from the template',st); f.set('6b2b4178becccd95cf0b6061',st)
    # B1: task template
    p=branch(f,'The order line names it (other)','Has the service a task template?','Yes, a task template',[[cond(PRD,7,TT,'Task Template',29,'31',[],'406',1)]],'No task template')
    t=search(f,p[0],'The task template',T,[('rowid','Record ID',2,'1',[ref(PRD,7,TT,'Task Template','406')]),(tid['project'],'Project',29,'33',[ref(THAT,7,'rowid','Record ID','406')],1)])
    k=search(f,t,'The new task',T,[('rowid','Record ID',2,'1',[ref(MK,6,'rowid','Record ID','1')])])
    c=f.add(k,CODE,'What the task takes from it',action='102')
    f.set(c,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in (('id',f'${t}-rowid$'),('number',f'${ORD}-6ab0a141805aef703286cf7f$'),('name',f'${t}-{tid["name"]}$'),('own',f'${t}-{AH}$'),('hours',f'${WHAT}-hours$'))],
      'code':"""// A task made from a template: named after the order and the template, with the template's hours, or else those of the order line.
var own = parseFloat(input.own) || 0;
output = { found: input.id ? '1' : '0', title: [input.number, input.name].filter(Boolean).join(' - '), hours: (own > 0 ? own : parseFloat(input.hours) || 0).toFixed(2) };"""}); f.results(c); f._read()
    q=branch(f,c,'Is it a template of that project?','Yes, it is',[[cond(c,14,'found','found',2,'1',[{'value':'1'}],'102')]],'No, it is not')
    u=f.add(q[0],ACTION,'The task is a copy of its template',action='2',ws=T)
    f.set(u,{'appId':T,'appType':1,'actionId':'2','selectNodeId':k,'executeType':0,'fields':[{'fieldId':tid['name'],'type':2,'fieldValue':f'${c}-title$'},{'fieldId':AH,'type':6,'fieldValue':f'${c}-hours$'},{'fieldId':tid['desc'],'type':41,**val(t,tid['desc'],41)},{'fieldId':tid['tags'],'type':29,'enumDefault':2,**val(t,tid['tags'],29)},{'fieldId':tid['prio'],'type':11,**val(t,tid['prio'],11)},{'fieldId':tid['users'],'type':26,'enumDefault':1,**val(t,tid['users'],26)}]})
    v=branch(f,u,'Has the template sub-tasks?','Yes, sub-tasks',[[cond(t,7,tid['subs'],'Sub-tasks',29,'31',[],'406',2)]],'No sub-tasks')
    g=f.add(v[0],MANY,"The template's sub-tasks",action='401',ws=T); ex=f.d("The product's template"); print({a:b for a,b in ex.items() if a not in('controls','flowNodeList') and b not in(None,'',[],{},False)})
    f.set(g,{'appId':T,'appType':1,'actionId':'401','selectNodeId':t,'fields':[{'fieldId':tid['subs'],'type':29,'enumDefault':2}]})
    s2=f.add(g,ACTION,'The same sub-tasks',action='1',ws=T)
    vm=lambda cid,typ: val(g,cid,typ,13,'401')
    rw=lambda node,nt,ac: {'fieldValueId':'rowid','fieldValueType':2,'nodeId':node,'sureNodeId':node,'nodeAppType':1,'nodeTypeId':nt,'nodeActionId':ac}
    src=json.load(open(sorted(x for x in __import__('glob').glob('fixes/backup/6b2acdedbecccd95cfc6a959.*.json') if re.search(r'\.\d{8}\.json$',x))[-1]))['details']['6b2acdf0fde3866cd87986b2']
    print(json.dumps([x for x in src['fields'] if x['fieldId']==tid['parent']])[:600])
    keep=[]
    for x in copy.deepcopy(src['fields']):
        if x['fieldId'] in ('6b2b9279bb0a1fd6d9c45795','6b2b9279bb0a1fd6d9c45796',TM): continue
        if x['nodeId']=='6b2acdf0fde3866cd8798398': x['nodeId']=g; x['sureNodeId']=g if x.get('sureNodeId') else x.get('sureNodeId')
        if isinstance(x.get('fieldValue'),str): x['fieldValue']=x['fieldValue'].replace('6b2acdf0fde3866cd8798398',g)
        keep.append(x)
    by={x['fieldId']:x for x in keep}
    par=by[tid['parent']]; par.update(nodeId=k,sureNodeId=k if par.get('sureNodeId') else par.get('sureNodeId'),nodeTypeId=7,nodeActionId='406')
    mk={x['fieldId']:x for x in f.d(MK)['fields']}
    by[SL]=copy.deepcopy(mk[SL]); by[SO]=copy.deepcopy(mk[SO]); by[LW]=copy.deepcopy(mk[LW]); by[tid['cust']]=copy.deepcopy(mk[tid['cust']])
    f.set(s2,{'appId':T,'appType':1,'actionId':'1','selectNodeId':g,'fields':list(by.values())})
    # B21: milestones
    b=f.id('Does it make a task?')
    w=branch(f,b,'Is it invoiced by milestones?','Yes, by milestones',[[cond(NOW,7,TS,'Track Service',11,'1',[{'value':{'key':KEY,'value':'Project Milestones'}}],'406',1),cond(NOW,7,GP,'Generated Project',29,'31',[],'406',1)]+[cond(WHAT,14,'project','project',2,'2',[{'value':z}],'102') for z in('none','product','order')]],'No, not by milestones')
    h=search(f,w[0],'The milestone it has',M,[(SI,'Sales Order Item',29,'33',[ref(LINE,7,'rowid','Record ID','406')],1)])
    pj=search(f,h,'The project of its milestones',PR,[('rowid','Record ID',2,'1',[ref(NOW,7,GP,'Generated Project','406')])])
    um=f.add(pj,ACTION,'It uses milestones',action='2',ws=PR); f.set(um,{'appId':PR,'appType':1,'actionId':'2','selectNodeId':pj,'executeType':0,'fields':[{'fieldId':UM,'type':36,'fieldValue':'1'}]})
    c2=f.add(um,CODE,'Does it need a milestone?',action='102')
    f.set(c2,{'actionId':'102','maxRetries':1,'inputDatas':[{'name':a,'value':b} for a,b in (('has',f'${h}-rowid$'),('project',f'${WHAT}-project$'),('template',f'${TPL}-{MC}$'),('text',f'${LINE}-6ab0c864e43d174ab37535fa$'),('title',f'${WHAT}-title$'))],
      'code':"""// A service invoiced by milestones gets one for its whole quantity, once. A new project made from a template with milestones gets those instead (they take the order line there).
var n = parseFloat(String(input.template || '').replace(/[^0-9.]/g, '')) || 0;
output = { make: input.has || input.project === 'make' && n > 0 ? '0' : '1', name: String(input.text || '').split(/\\r?\\n/).filter(Boolean).join(' ').slice(0, 200) || String(input.title || '') };"""}); f.results(c2); f._read()
    y=branch(f,c2,'Is one made?','Yes, one milestone',[[cond(c2,14,'make','make',2,'1',[{'value':'1'}],'102')]],'No, it has its milestones')
    a1=f.add(y[0],ACTION,'Make its milestone',action='1',ws=M)
    ln=next(x for x in f.d(MK)['fields'] if x['fieldId']==SL); pj1=copy.deepcopy(next(x for x in f.d(MK)['fields'] if x['fieldId']==tid['project']))
    f.set(a1,{'appId':M,'appType':1,'actionId':'1','fields':[{'fieldId':'6b29200d60452c88e554abfd','type':2,'fieldValue':f'${c2}-name$'},{**pj1,'fieldId':'6b29200d60452c88e554abfe','nodeId':pj,'sureNodeId':pj if pj1.get('sureNodeId') else pj1.get('sureNodeId')},{**copy.deepcopy(ln),'fieldId':SI},{'fieldId':PC,'type':6,'fieldValue':'100'},{'fieldId':'ownerid','type':26,'enumDefault':0,'fieldValue':'[]'}]})
    tk=branch(f,a1,'Did it make a task of its own?','Yes, a task of its own',[[cond(WHAT,14,'task','task',2,'1',[{'value':'make'}],'102')]],'No, no task of its own')
    t2=search(f,tk[0],'That task',T,[(SL,'Sales Order Item',29,'33',[ref(LINE,7,'rowid','Record ID','406')],1),(tid['project'],'Project',29,'33',[ref(pj,7,'rowid','Record ID','406')],1),(tid['parent'],'Parent Task',29,'32',[],1)])
    tt=branch(f,t2,'Is it found?','Yes, found',[[cond(t2,7,'rowid','Record ID',2,'7',[],'406')]],'No, not found')
    m1=f.add(tt[0],ACTION,'The task belongs to the milestone',action='2',ws=T)
    f.set(m1,{'appId':T,'appType':1,'actionId':'2','selectNodeId':t2,'executeType':0,'fields':[{**copy.deepcopy(pj1),'fieldId':TM,'nodeId':a1,'sureNodeId':a1 if pj1.get('sureNodeId') else pj1.get('sureNodeId'),'nodeTypeId':6,'nodeActionId':'1'}]})
    f.show(); ok,tx=f.check(); print(ok,tx[-1200:]); print(sorted(f.diff(quiet=True)))
except BaseException as e:
    import traceback; traceback.print_exc(); f.drop(); print('DROPPED')
