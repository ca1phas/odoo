"""E2E-NEW-B34, step 6 of the test: the printed tax lines of an invoice with more than ten lines are added up once after the last change, so that the accounts of its lines are there sooner.   build6.py twin | field | worker | line [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *; from build1 import _fn, _wf; from build1b import NOTE
TAX='6ab60da594093ab76b0e11fd'; DOC_TAX='6ab9e01ce606b26d26402ab8'; ILINES=ws_id('Invoice Lines'); INVS=ws_id('Invoices'); WN3='Invoicing Sub - The printed tax lines of a long document'; FN='Tax Lines Run (Service)'; AL='x_invoicing__tax_lines_run'; MANY_LINES=10; WAIT2=5
what=sys.argv[1]
def of_doc(n,name,nt,act,st,sn):
    src=next(d for d in read(TAX).det.values() if d.get('name')=='How many lines it has')['filters'][0]['conditions'][0]; o=copy.deepcopy(src); assert len(o)==1 and o[0]['filedValue']=='Invoice'
    for x in o:
        x.update(nodeId=n,nodeName=name,nodeType=nt,actionId=act)
        for v in x['conditionValues']: v.update(nodeId=st,nodeName=sn,nodeType=0,appType=1,actionId='')
    return o
if what=='twin':
    a,b=read(TAX),read(DOC_TAX); ca=next(i for i,r in a.nodes.items() if r['type']==CODE and 'by group' in r['name']); cb=next(i for i,r in b.nodes.items() if r['type']==CODE)
    k=lambda f,i:[(x['name'],x['value'].split('-',1)[-1]) for x in f.det[i]['inputDatas']]; print('same code',a.code(ca)==b.code(cb),'same inputs',k(a,ca)==k(b,cb)); b.show(); print('config',{x:v for x,v in s.workflow_call('process/getProcessConfig',{'processId':DOC_TAX},method='GET').get('data',{}).items() if x in('triggerType','processIds','executeType')}, wf_info(DOC_TAX)['last'])
    for f in (a,b): print([ (r['name'],json.dumps([[(y['filedValue'],y['conditionId']) for y in g] for g in f.det[r['id']].get('conditions') or []])) for r in f.rows if r['type']==PATH])
if what=='field':
    w=Sheet('Invoice Lines',ID,lane=LANE); have=[c for c in w.controls if c.get('alias')==AL]
    if not have: w.add([dict(controlName=FN,type=2,enumDefault=2,alias=AL,desc='The run that wrote the tax groups of this line last.',hint='',fieldPermission='011',sectionId='',row=9999,col=0,size=6,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: the run that wrote the tax groups of the line last')
    w.load(); c=next(c for c in w.controls if c.get('alias')==AL); save(itax=c['controlId']); print('field',{k:c.get(k) for k in('controlId','controlName','alias','fieldPermission','type')})
if what=='worker':
    f=Flow(TAX,ID,LANE)
    try:
        if not J.get('itaxworker'):
            x=f.add(f.rows[0]['id'],SUB,'draft',ws=ILINES); f.set(x,{'appId':ILINES,'appType':1,'selectNodeId':f.rows[0]['id'],'executeType':3,'subProcessId':'','subProcessName':WN3,'nextExecute':False,'fields':[],'executeAllCount':50000}); u=f.d(x)['subProcessId']; assert u; save(itaxworker=u); print('worker',u)
    finally: f.drop()
    u=J['itaxworker']; g=read(u); st,sn=g.rows[0]['id'],g.rows[0]['name']; I_=of_doc('x','x',7,'406',st,sn)[0]['filedId']
    if len(g.nodes)==1:
        a=g.add(st,DELAY,'Let the other changes come'); g.set(a,secs(fixed=str(WAIT2)))
        B='The newest note on its lines'; b=one(g,a,B,ILINES,lambda n,nm: of_doc(n,nm,SEARCH,'406',st,sn)); g.set(b,lambda d:d.update(sorts=[{'controlId':J['itax'],'controlType':2,'isAsc':False}]))
        K='Is this the last change?'; k=code(g,b,K,{'top':f"${b}-{J['itax']}$",'me':f"${st}-{J['itax']}$"},NOTE.replace('to work the lines out','to add up the taxes of the document').replace('(this run)','(the run that called this one)'),{'top':'6b31cd137c71b49e0cadaba2','me':'6b31cd14817e8dd594069a4d'})
        q,p=branch(g,k,'Did a later change come?',[('No: add up its taxes',[[cond(k,K,CODE,'102','go','go',2,'1',[{'value':'1'}],at=12)]]),('Yes: its run does it',None)])
        C='Its document'; c=one(g,p[0],C,INVS,lambda n,nm:[cond(n,nm,SEARCH,'406','rowid','Record ID',2,'1',[ref(st,sn,0,'',I_,'Invoice')])])
        e=g.add(c,SUB,'Its printed tax lines',ws=INVS); g.set(e,{'appId':INVS,'appType':1,'selectNodeId':c,'executeType':3,'subProcessId':DOC_TAX,'subProcessName':"Printed tax lines follow the invoice's tax mode",'nextExecute':False,'fields':[],'executeAllCount':50000})
    g._read(); g.show(); ok,t=g.check(); print('valid',ok,'' if ok else t[:700])
    if ok and 'publish' in sys.argv:
        if wf_info(u)['name']!=WN3: _wf.rename_process(s,u,WN3,'Called for a line of a document with more than ten lines, after the tax groups of the line are written. Waits, and adds up the taxes of the document only when no later change came: so a long document is added up once and not once for every line.')
        r=_wf.publish(s,u,True); i=wf_info(u); print('published',(r or {}).get('isPublish'),i['name'],i['version']); save(itaxworker_version=i['version']); change_log(kind='new workflow',id=u,name=WN3,finding=ID,lane=LANE,what='adds up the printed tax lines of a long document once, after the last change',after=i['version'])
if what=='line':
    f=Flow(TAX,ID,LANE)
    try:
        st,sn=f.rows[0]['id'],f.rows[0]['name']; W="Write this line's tax groups"; C='How many lines the document has'; G='A few lines, or many?'
        w=f.id(W); like=copy.deepcopy(next(d for d in read(J['worker']).det.values() if d.get('name')=='Note this run on the line')['fields'][0]); like.update(fieldId=J['itax'],alias=AL,desc='The run that wrote the tax groups of this line last.')
        f.set(w,lambda d:d.update(fields=d['fields']+[like]))
        a=f.add(w,FORMULA,C,action='107',ws=ILINES); f.set(a,{'appId':ILINES,'appType':1,'actionId':'107','execute':True,'reportType':0,'nullZero':True,'filters':[{'spliceType':1,'conditions':[of_doc(a,C,18,'107',st,sn)]}]})
        g,p=branch(f,a,G,[('Up to ten: at once, as they are',[[cond(a,C,FORMULA,'107','number_fx_id','Result',6,'13',[{'value':str(MANY_LINES)}],at=11)]]),('More: once, after the last change',None)],move=True)
        x=f.add(p[1],SUB,'Add up its taxes after the last change',ws=ILINES); f.set(x,{'appId':ILINES,'appType':1,'selectNodeId':f.id('The line, if it is still there'),'executeType':3,'subProcessId':J['itaxworker'],'subProcessName':WN3,'nextExecute':False,'fields':[],'executeAllCount':50000})
        f._read(); f.show(); d=f.diff(quiet=True); print('differs',{k:v[:3] for k,v in d.items()}); ok,t=f.check(); print('valid',ok,'' if ok else t[:700])
        if ok and 'publish' in sys.argv: save(itax_version=f.publish([W,C,G,'Up to ten: at once','More: once','Add up its taxes after'],'a document with more than ten lines: its printed tax lines are added up once after the last change, not once for each line'))
        else: f.drop()
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise
