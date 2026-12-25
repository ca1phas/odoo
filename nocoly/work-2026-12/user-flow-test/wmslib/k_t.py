import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn,_wf
N='ZZ TEST UAT WMS - counts for a set (switch off after the test)'; REF='6b200b777b41a95eb722be20'
if 't' not in F:
    r=subprocess.run(['hap','--profile','nocoly','--json','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','A trial of one test bill. Switched off after the test.'],capture_output=True,text=True)
    d=json.loads(r.stdout); d=d.get('data',d); F['t']=d.get('id') if isinstance(d,dict) else d; sv()
f=mk(F['t'],N); st=next(i for i,r in f.nodes.items() if r['type']==0)
if len(f.nodes)==1:
    S0='The test bill gets a T: reference'
    _fn.save_node(s,f.wid,st,0,{'appId':BM,'appType':1,'triggerId':'4','assignFieldIds':[REF],'returns':[],'operateCondition':[[cond(st,S0,0,'',REF,'Reference',2,'5',[{'value':'T:'}])]]},name=S0); f._read()
    a=f.add(st,CODE,'Which product',action='102'); f.set(a,lambda x:x.update(code="output = {id: String(input.r || '').replace('T:','').trim()};",inputDatas=[{'name':'r','value':f'${st}-{REF}$'}])); f.results(a)
    PN='The product'; p=f.add(a,SEARCH,PN,action='406',ws=PV)
    f.set(p,{'appId':PV,'appType':1,'actionId':'406','filters':[{'spliceType':1,'conditions':[[cond(p,PN,7,'406','rowid','Record ID',2,'9',[{'nodeId':a,'nodeName':'Which product','nodeType':14,'appType':12,'actionId':'102','controlId':'id','controlName':'id','sureNodeId':a}])]]}]})
    def count(after,name,ws,conds):
        n=f.add(after,FORMULA,name,action='107',ws=ws); f.set(n,{'appId':ws,'appType':1,'actionId':'107','reportControlId':'','reportType':0,'nullZero':True,'execute':True,'filters':[{'spliceType':1,'conditions':[conds(n,name)]}]}); return n
    prod=lambda n,nm:cond(n,nm,18,'107',bP,'Product',29,'33',[ref(p,PN,7,'406',vP,'Product')],1)
    kit=lambda n,nm:[prod(n,nm),cond(n,nm,18,'107',bT,'BoM Type',11,'9',KIT),cond(n,nm,18,'107',bA,'Active',36,'29')]
    c1=count(p,'A set for all variants?',BM,lambda n,nm:kit(n,nm)+[cond(n,nm,18,'107',bV,'Product Variant',29,'32',en=1)])
    c2=count(c1,'A set for this variant?',BM,lambda n,nm:kit(n,nm)+[cond(n,nm,18,'107',bV,'Product Variant',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1)])
    c3=count(c2,'Sets it is a part of',BL,lambda n,nm:[cond(n,nm,18,'107',lC,'Component',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1),cond(n,nm,18,'107',lT,'Bill Type (Service)',11,'9',KIT)])
    k=f.add(c3,CODE,'Join',action='102'); f.set(k,lambda x:x.update(code="output = {t: 'all=' + input.a + ' one=' + input.b + ' part=' + input.c};",inputDatas=[{'name':x,'value':f'${y}-number_fx_id$'} for x,y in(('a',c1),('b',c2),('c',c3))])); f.results(k)
    u=f.add(k,ACTION,'Say it',action='2',ws=BM); f.set(u,{'appId':BM,'appType':1,'actionId':'2','selectNodeId':st,'executeType':0,'fields':[{'fieldId':REF,'type':2,'fieldValue':f'${k}-t$'}]})
f.show(); print(f.check()[1][:300]); print((_wf.publish(s,F['t'],True) or {}).get('isPublish'),wf_info(F['t'])['on']); change_log(kind='new workflow (trial)',id=F['t'],name=N,finding='MRP-B13',lane='wms',what='trial of three counts on one test bill; switched off afterwards',before='',after='')
