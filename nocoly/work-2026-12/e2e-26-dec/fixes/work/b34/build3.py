"""E2E-NEW-B34, step 3: stock moves of a product that stands on more than three open quotation lines: these lines are worked out once after the last move, not once for every move.   build3.py field | flow [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *; from build1 import _fn, _wf
FLOW='6b10007ad65a9e3ec9aab8ab'; VAR='6aa90c161204328eb1af1b82'; MP='6ac327555e337edf2bf1bf62'; FN='Stock Check Run (Service)'; what=sys.argv[1]
if what=='field':
    w=Sheet('Product Variants',ID,lane=LANE); have=[c for c in w.controls if c.get('alias')=='x_sales__stock_check_run']
    if not have: w.add([dict(controlName=FN,type=2,enumDefault=2,alias='x_sales__stock_check_run',desc='The run that works out the stock figures of the quotation lines of this product.',hint='',fieldPermission='011',sectionId='',row=9999,col=0,size=6,advancedSetting={'sorttype':'en'},required=False,attribute=0,userPermission=0)],'new hidden text field: the run that works out the quotation lines of the product after its stock moved')
    w.load(); c=next(c for c in w.controls if c.get('alias')=='x_sales__stock_check_run'); save(var=c['controlId']); print('field',{k:c.get(k) for k in('controlId','controlName','alias','fieldPermission','type')})
if what=='flow':
    f=Flow(FLOW,ID,LANE)
    try:
        st,sn=f.rows[0]['id'],f.rows[0]['name']; G0="The product's quotation lines that show stock"; src=f.d(G0); W='Wait for the balances to settle'
        def two(n,name,nt,act):
            o=copy.deepcopy(src['filters'][0]['conditions'][0]); assert len(o)==2
            for x in o: x.update(nodeId=n,nodeName=name,nodeType=nt,actionId=act)
            return o
        C='How many quotation lines show its stock'; B='A few lines, or many?'
        a=f.add(f.id(W),FORMULA,C,action='107',ws=LINES); f.set(a,{'appId':LINES,'appType':1,'actionId':'107','execute':True,'reportType':0,'nullZero':True,'filters':[{'spliceType':1,'conditions':[two(a,C,18,'107')]}]})
        g,p=branch(f,a,B,[('Up to three: at once, as they are',[[cond(a,C,FORMULA,'107','number_fx_id','Result',6,'13',[{'value':str(FEW)}],at=11)]]),('More: once, after the last move',None)],move=True)
        prod=lambda: ref(st,sn,0,'',MP,'Product')
        N1='Note this run on the product'; b=f.add(p[1],SEARCH,N1,action='421',ws=VAR); f.set(b,{'appId':VAR,'appType':1,'actionId':'421','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(b,N1,SEARCH,'421','rowid','Record ID',2,'1',[prod()])]]}],'fields':[{'fieldId':J['var'],'type':2,'fieldValue':f'${SYS}-instanceId$'}]})
        K='How long to wait'; SRC='// How long to wait for the next stock move of this product, in seconds: at least 10, and two for every quotation line that will be worked out, 59 at most. So the lines are never worked out faster than they can be.\nvar n=parseFloat(String(input.lines===undefined||input.lines===null?"":input.lines).replace(/,/g,""))||0;\noutput={secs:String(Math.min(59,Math.max(10,Math.ceil(2*n))))};\n'
        k=code(f,b,K,{'lines':f'${a}-number_fx_id$'},SRC,{'lines':'67'})
        d=f.add(k,DELAY,'Let the other moves come'); f.set(d,secs((k,K)))
        N2='The product, when it still names this run'; c=one(f,d,N2,VAR,lambda n,nm:[cond(n,nm,SEARCH,'406','rowid','Record ID',2,'1',[prod()]),cond(n,nm,SEARCH,'406',J['var'],FN,2,'9',[ref(SYS,'System',100,'','instanceId','Execution instance ID',100)])])
        g2,q=branch(f,c,'Did a later move come?',[('No: work the lines out',[[cond(c,N2,SEARCH,'406','rowid','Record ID',2,'7')]]),('Yes: its run does it',None)])
        G1='Its quotation lines that show stock'; e=f.add(q[0],MANY,G1,action='400',ws=LINES); f.set(e,{'appId':LINES,'appType':1,'actionId':'400','execute':True,'sorts':[{'controlId':'ctime','controlType':16,'isAsc':True}],'filters':[{'spliceType':1,'conditions':[two(e,G1,MANY,'400')]}]})
        S1='Work each of them out'; x=f.add(e,SUB,S1,ws=LINES); f.set(x,{'appId':LINES,'appType':1,'selectNodeId':e,'executeType':3,'subProcessId':ONE_LINE,'subProcessName':'Stock availability: one line','nextExecute':False,'fields':[],'executeAllCount':50000})
        f._read(); f.show(); df=f.diff(quiet=True); print('differs',{k:v[:2] for k,v in df.items()}); ok,t=f.check(); print('valid',ok,'' if ok else t[:700])
        if ok and 'publish' in sys.argv: save(stock_version=f.publish([C,B,'Up to three: at once','More: once',N1,K,'Let the other moves come',N2,'Did a later move come?','No: work the lines out','Yes: its run does it',G1,S1],'a product on more than three open quotation lines: they are worked out once after the last stock move, not once for every move'))
        else: f.drop()
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise
