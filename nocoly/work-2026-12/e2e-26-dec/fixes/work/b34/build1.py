"""E2E-NEW-B34, step 1: the figures of stock on a quotation are worked out once after the last change, not once per changed line.
   build1.py field | worker | line [publish]
   field   a hidden text field on Order Lines: the run that will work out the lines of that product
   worker  the new sub-process 'Stock availability: many lines of one product'
   line    'Stock availability: a quotation line changed' calls it when the product stands on more than three lines"""
import sys, os; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work','/tmp/claude-0/s/540252497051/scratchpad/uft']
from salesr_lib import *; from fixlib import _fn, _wf
ID='E2E-NEW-B34'; LANE='salesx'; LINES='6ab0c740e43d174ab37535b2'; P=f'{FIX}/work/b34/ids.json'; J=json.load(open(P)) if os.path.exists(P) else {}
save=lambda **k:(J.update(k),json.dump(J,open(P,'w'),indent=1))
A_LINE='6afabc5a18773a25813adc25'; ONE_LINE='6afabc62714186313dc4ab73'; O_='6ab0c740e43d174ab37535b1'; P_='6ab0c864e43d174ab37535f8'; T_='6ab0c864e43d174ab37535f7'; NO_='6ab4a3747d58b0f4494fef36'
FEW=3; WAIT=10; WN='Stock availability: many lines of one product'
def read(wid): g=Flow.__new__(Flow); g.wid,g.finding,g.lane,g.added,g.replaced=wid,ID,LANE,set(),set(); g._read(); return g
def three(n,name,nt,act,st,sn,at=1):
    """this product's lines on the same order: the three conditions of the step that did it until now, for another step"""
    src=next(d for d in read(ONE_LINE).det.values() if d.get('name')=="This product's lines on the order")['filters'][0]['conditions'][0]; o=copy.deepcopy(src); assert [x['filedId'] for x in o]==[O_,P_,T_],o
    for x in o:
        x.update(nodeId=n,nodeName=name,nodeType=nt,actionId=act)
        for v in x['conditionValues']:
            if v.get('nodeId'): v.update(nodeId=st,nodeName=sn,nodeType=0,appType=at,actionId='')
    return o
if __name__=='__main__':
    what=sys.argv[1]
    if what=='field':
        w=Sheet('Order Lines',ID,lane=LANE); have=[c for c in w.controls if c.get('alias')=='x_sales__stock_check_run']; like=next(c for c in w.controls if c['controlName']=='Hours changed (Service)')
        print('like',{k:like.get(k) for k in ('type','enumDefault','fieldPermission','controlPermissions','alias','desc','sectionId','row','col','size','advancedSetting')})
        if not have:
            new=w.add([dict(controlName='Stock Check Run (Service)',type=2,enumDefault=like['enumDefault'],alias='x_sales__stock_check_run',desc='The run that works out the stock figures of the lines of this product.',hint='',fieldPermission='011',sectionId=like.get('sectionId') or '',row=9999,col=0,size=like.get('size') or 12,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: the run that works out the stock figures of the lines of a product on a quotation'); save(run=new['Stock Check Run (Service)'])
        w.load(); c=next(c for c in w.controls if c.get('alias')=='x_sales__stock_check_run'); save(run=c['controlId']); print('field',{k:c.get(k) for k in('controlId','controlName','alias','fieldPermission','type','sectionId','row')})
    SYSRUN=lambda: ref(SYS,'System',100,'','instanceId','Execution instance ID',100)
    SORT_NO=[{'controlId':NO_,'controlType':33,'isAsc':True}]
    if what=='worker':
        f=Flow(A_LINE,ID,LANE)
        try:
            if not J.get('worker'):
                x=f.add(f.rows[0]['id'],SUB,'draft',ws=LINES); f.set(x,{'appId':LINES,'appType':1,'selectNodeId':f.rows[0]['id'],'executeType':3,'subProcessId':'','subProcessName':WN,'nextExecute':False,'fields':[],'executeAllCount':50000}); u=f.d(x)['subProcessId']; assert u; save(worker=u); print('worker',u)
            g=read(J['worker']); st,sn=g.rows[0]['id'],g.rows[0]['name']
            if len(g.nodes)==1:
                a=g.add(st,SEARCH,'Note this run on the first of these lines',action='421',ws=LINES); n='Note this run on the first of these lines'
                g.set(a,{'appId':LINES,'appType':1,'actionId':'421','executeType':2,'sorts':SORT_NO,'filters':[{'spliceType':1,'conditions':[three(a,n,SEARCH,'421',st,sn)]}],'fields':[{'fieldId':J['run'],'type':2,'fieldValue':f'${SYS}-instanceId$'}]})
                b=g.add(a,DELAY,'Let the other changes come'); g.set(b,secs(fixed=str(WAIT)))
                n='The line that still names this run'
                def still(k,nm):
                    o=[x for x in three(k,nm,SEARCH,'406',st,sn) if x['filedId']==O_]; return o+[cond(k,nm,SEARCH,'406',J['run'],'Stock Check Run (Service)',2,'9',[SYSRUN()])]
                c=one(g,b,n,LINES,still)
                q,p=branch(g,c,'Did a later change come?',[('No: work the lines out',[[cond(c,n,SEARCH,'406','rowid','Record ID',2,'7')]]),('Yes: its run does it',None)])
                d=g.add(p[0],MANY,"This product's lines on the quotation",action='400',ws=LINES); n="This product's lines on the quotation"
                g.set(d,{'appId':LINES,'appType':1,'actionId':'400','execute':True,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[three(d,n,MANY,'400',st,sn)]}]})
                e=g.add(d,SUB,'Work out each line',ws=LINES); g.set(e,{'appId':LINES,'appType':1,'selectNodeId':d,'executeType':3,'subProcessId':ONE_LINE,'subProcessName':'Stock availability: one line','nextExecute':True,'fields':[],'executeAllCount':50000})
            g._read(); g.show(); ok,t=g.check(); print('valid',ok,'' if ok else t[:700])
        finally: f.drop()
    if what=='worker-publish':
        u=J['worker']; g=read(u); ok,t=g.check(); assert ok,t[:500]
        if wf_info(u)['name']!=WN: _wf.rename_process(s,u,WN,'Called for a line of a quotation whose product stands on more than three lines. Notes itself on the first of these lines, waits, and works them all out only when no later change came: so a long quotation is worked out once and not once for every line.')
        r=_wf.publish(s,u,True); i=wf_info(u); print('published',(r or {}).get('isPublish'),i['name'],i['version'],'status',i['status'],'on',i['on']); save(worker_version=i['version'])
        change_log(kind='new workflow',id=u,name=WN,finding=ID,lane=LANE,what='works out the stock figures of all lines of one product on a quotation once, after the last change',after=i['version'])
    if what=='line':
        f=Flow(A_LINE,ID,LANE); ok=False
        try:
            st,sn=f.rows[0]['id'],f.rows[0]['name']; C='How many lines of the product it has'; G="A few lines, or many?"
            a=f.add(st,FORMULA,C,action='107',ws=LINES)
            f.set(a,{'appId':LINES,'appType':1,'actionId':'107','execute':True,'reportType':0,'nullZero':True,'filters':[{'spliceType':1,'conditions':[three(a,C,18,'107',st,sn)]}]})
            g,p=branch(f,a,G,[('A few: at once, as they are',[[cond(a,C,FORMULA,'107','number_fx_id','Result',6,'13',[{'value':str(FEW)}],at=11)]]),('Many: once, after the last change',None)],move=True)
            x=f.add(p[1],SUB,'Work them out after the last change',ws=LINES); f.set(x,{'appId':LINES,'appType':1,'selectNodeId':st,'executeType':3,'subProcessId':J['worker'],'subProcessName':WN,'nextExecute':False,'fields':[],'executeAllCount':50000})
            f._read(); f.show(); d=f.diff(quiet=True); print('differs',{k:v[:2] for k,v in d.items()}); ok,t=f.check(); print('valid',ok,'' if ok else t[:700])
            if ok and 'publish' in sys.argv: v=f.publish([C,G,'A few: at once','Many: once','Work them out after'],'when the product stands on more than three lines of the quotation its lines are worked out once after the last change, not once for each changed line'); save(line_version=v)
            else: f.drop()
        except BaseException as e: print(repr(e)[:900]); f.drop(); raise
