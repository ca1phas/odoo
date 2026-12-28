"""E2E-NEW-B34, step 2: the printed tax lines of an order with more than ten lines are worked out once after the last change, not once for every line.   build2.py field | worker | line [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *; from build1 import _fn, _wf; from build1b import NOTE
TAX='6ab60b1994093ab76b0de551'; ORDER_TAX='6ab9ded3a2c872a5c17e601a'; ORDERS_='6ab09897e43d174ab3752d7b'; WN2='Sales Sub - The printed tax lines of a long order'; MANY_LINES=10; WAIT2=5; FN='Tax Lines Run (Service)'
what=sys.argv[1] if __name__=='__main__' else ''
def of_order(n,name,nt,act,st,sn): return [x for x in three(n,name,nt,act,st,sn) if x['filedId']==O_]
if what=='field':
    w=Sheet('Order Lines',ID,lane=LANE); have=[c for c in w.controls if c.get('alias')=='x_sales__tax_lines_run']
    if not have: w.add([dict(controlName=FN,type=2,enumDefault=2,alias='x_sales__tax_lines_run',desc='The run that wrote the tax groups of this line last.',hint='',fieldPermission='011',sectionId='',row=9999,col=0,size=6,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: the run that wrote the tax groups of the line last')
    w.load(); c=next(c for c in w.controls if c.get('alias')=='x_sales__tax_lines_run'); save(tax=c['controlId']); print('field',{k:c.get(k) for k in('controlId','controlName','alias','fieldPermission','type')})
if what=='worker':
    f=Flow(TAX,ID,LANE)
    try:
        if not J.get('taxworker'):
            x=f.add(f.rows[0]['id'],SUB,'draft',ws=LINES); f.set(x,{'appId':LINES,'appType':1,'selectNodeId':f.rows[0]['id'],'executeType':3,'subProcessId':'','subProcessName':WN2,'nextExecute':False,'fields':[],'executeAllCount':50000}); u=f.d(x)['subProcessId']; assert u; save(taxworker=u); print('worker',u)
    finally: f.drop()
    u=J['taxworker']; g=read(u); st,sn=g.rows[0]['id'],g.rows[0]['name']
    if len(g.nodes)==1:
        a=g.add(st,DELAY,'Let the other changes come'); g.set(a,secs(fixed=str(WAIT2)))
        B='The newest note on its lines'; b=one(g,a,B,LINES,lambda n,nm: of_order(n,nm,SEARCH,'406',st,sn)); g.set(b,lambda d:d.update(sorts=[{'controlId':J['tax'],'controlType':2,'isAsc':False}]))
        K='Is this the last change?'; k=code(g,b,K,{'top':f"${b}-{J['tax']}$",'me':f"${st}-{J['tax']}$"},NOTE.replace('to work the lines out','to add up the taxes of the order').replace('(this run)','(the run that called this one)'),{'top':'6b31cd137c71b49e0cadaba2','me':'6b31cd14817e8dd594069a4d'})
        q,p=branch(g,k,'Did a later change come?',[('No: add up its taxes',[[cond(k,K,CODE,'102','go','go',2,'1',[{'value':'1'}],at=12)]]),('Yes: its run does it',None)])
        C='Its order'; c=one(g,p[0],C,ORDERS_,lambda n,nm:[cond(n,nm,SEARCH,'406','rowid','Record ID',2,'1',[ref(st,sn,0,'',O_,'Orders')])])
        e=g.add(c,SUB,'Its printed tax lines',ws=ORDERS_); g.set(e,{'appId':ORDERS_,'appType':1,'selectNodeId':c,'executeType':3,'subProcessId':ORDER_TAX,'subProcessName':"Printed tax lines follow the order's tax mode",'nextExecute':False,'fields':[],'executeAllCount':50000})
    g._read(); g.show(); ok,t=g.check(); print('valid',ok,'' if ok else t[:700])
    if ok and 'publish' in sys.argv:
        if wf_info(u)['name']!=WN2: _wf.rename_process(s,u,WN2,'Called for a line of an order with more than ten lines, after the tax groups of the line are written. Waits, and adds up the taxes of the order only when no later change came: so a long order is added up once and not once for every line.')
        r=_wf.publish(s,u,True); i=wf_info(u); print('published',(r or {}).get('isPublish'),i['name'],i['version']); save(taxworker_version=i['version']); change_log(kind='new workflow',id=u,name=WN2,finding=ID,lane=LANE,what='adds up the printed tax lines of a long order once, after the last change',after=i['version'])
if what=='line':
    f=Flow(TAX,ID,LANE)
    try:
        st,sn=f.rows[0]['id'],f.rows[0]['name']; W="Write this line's tax groups"; C='How many lines the order has'; G='A few lines, or many?'
        w=f.id(W); like=copy.deepcopy(next(d for d in read(J['worker']).det.values() if d.get('name')=='Note this run on the line')['fields'][0]); like.update(fieldId=J['tax'],alias='x_sales__tax_lines_run',desc='The run that wrote the tax groups of this line last.')
        f.set(w,lambda d:d.update(fields=d['fields']+[like]))
        a=f.add(w,FORMULA,C,action='107',ws=LINES); f.set(a,{'appId':LINES,'appType':1,'actionId':'107','execute':True,'reportType':0,'nullZero':True,'filters':[{'spliceType':1,'conditions':[of_order(a,C,18,'107',st,sn)]}]})
        g,p=branch(f,a,G,[('Up to ten: at once, as they are',[[cond(a,C,FORMULA,'107','number_fx_id','Result',6,'13',[{'value':str(MANY_LINES)}],at=11)]]),('More: once, after the last change',None)],move=True)
        x=f.add(p[1],SUB,'Add up its taxes after the last change',ws=LINES); f.set(x,{'appId':LINES,'appType':1,'selectNodeId':f.id('The line, if it is still there'),'executeType':3,'subProcessId':J['taxworker'],'subProcessName':WN2,'nextExecute':False,'fields':[],'executeAllCount':50000})
        f._read(); f.show(); d=f.diff(quiet=True); print('differs',{k:v[:3] for k,v in d.items()}); ok,t=f.check(); print('valid',ok,'' if ok else t[:700])
        if ok and 'publish' in sys.argv: save(tax_version=f.publish([W,C,G,'Up to ten: at once','More: once','Add up its taxes after'],'an order with more than ten lines: its printed tax lines are added up once after the last change, not once for each line'))
        else: f.drop()
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise
