from fixlib import *
from fixlib import _fn,_wf
OL=ws_id('Order Lines'); O=ws_id('Orders'); ST='6ab0a847e54d2a34fa4e7b96'
N={'orders':'6ab0c740e43d174ab37535b1','seq':'6ab0c740e43d174ab37535b7','pos':'6ab78d72e43d174ab36dfc31','type':'6ab0c864e43d174ab37535f7','opt':'6ab0d4bbe43d174ab3753782','seen':'6b2e1d354c38d63d3e83e7b2','deliv':'6b2529d53c113f17705cee29','down':'6b2a9d4abb0a1fd6d9c223cf','part':'6b2b9f0360452c88e557f8d5','qty':'6ab0c864e43d174ab37535fb','pname':'6ab953a2e54d2a34fa4ee1e0'}
hap=lambda *a: subprocess.run(['hap','--profile','nocoly',*a],capture_output=True,text=True)
idf='work-sales/opt.id'
if not os.path.exists(idf):
    r=hap('--json','workflow','create','-a',APP,'--type','worksheet','-n','Sales - The lines of an optional section start at quantity 0','-d','Ticking Optional Line on a section or subsection of a quotation puts its products to quantity 0, unticking puts them back to 1. A product added below it later starts at 0. Shipping, discount, down payment and combo product lines are left alone.')
    print(r.stdout[:200],r.stderr[:300]); d=json.loads(r.stdout); d=d.get('data',d); wid=d.get('id') or d.get('processId'); open(idf,'w').write(wid)
wid=open(idf).read(); print(wid)
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-G4','sales',set(),set(); f._read(); lock(wid,'SALES-G4','sales')
by=lambda n,t=None:([i for i in f.det if f.nodes[i]['name']==n and (t is None or f.nodes[i]['type']==t)] or [None])[0]
def C(n,t,act,fid,ft,cid,vals=(),src=0): return {"nodeId":n,"nodeName":f.nodes[n]['name'],"nodeType":t,"appType":1,"actionId":act,"filedId":fid,"filedValue":'',"sourceType":src,"filedTypeId":ft,"enumDefault":0,"conditionId":cid,"conditionValues":list(vals)}
def V(n,c): return {"nodeId":n,"nodeName":f.nodes[n]['name'],"nodeType":f.nodes[n]['type'],"appType":1,"controlId":c,"controlName":c}
K=lambda k,v:{"value":{"key":k,"value":v}}
SEC,SUBS,PRO=K('95b10f68-72da-466f-80e5-1e43d694249e','Section'),K('83f20d55-b006-4ce3-865f-5d054ad9261d','Subsection'),K('1d0faacc-2a0f-490d-b339-d077c034bc62','Product')
try:
    st=[i for i in f.det if f.nodes[i]['type']==0][0]
    h,c,b1=by('The headings of the order'),by('What does it ask for?'),by('Is there anything to do?')
    P1,P2='6b2e1da5f628c04aa3f55b45','6b2e1da5f628c04aa3f55b46'
    R=lambda n:V(c,n)
    BC=lambda n,fid,ft,cid,vals=():{"nodeId":n,"nodeName":f.nodes[n]['name'],"nodeType":f.nodes[n]['type'],"appType":1,"actionId":'102' if n==c else '406',"filedId":fid,"filedValue":fid,"sourceType":0,"filedTypeId":ft,"conditionId":cid,"conditionValues":list(vals)}
    f.set(P1,{'name':'Yes','operateCondition':[[BC(c,'what',2,'7')]]}); f.set(P2,{'name':'Nothing'})
    o=by('Its order, while it is a quotation') or f.add(P1,SEARCH,'Its order, while it is a quotation',None,action='406',ws=O)
    f.set(o,lambda d:d.update(appId=O,executeType=2,filters=[{"spliceType":1,"conditions":[[C(o,7,'406','rowid',2,'9',[V(st,N['orders'])]),C(o,7,'406',ST,11,'1',[K('e43e8565-506a-47c9-9883-29aabeded2c0','Quotation'),K('9dee5df2-d1d3-4382-aa22-37fedeabcba0','Quotation Sent')])]]}]))
    b2=by('Is it still a quotation?')
    if not b2:
        f.add(o,BRANCH,'Is it still a quotation?'); b2=by('Is it still a quotation?')
    Q=[i for i in f.det if f.nodes[i]['type']==PATH and i not in(P1,P2)]; Q1=[i for i in Q if f.nodes[i]['name'] in('','Yes, a quotation')][0]; Q2=[i for i in Q if i!=Q1][0]
    f.set(Q1,{'name':'Yes, a quotation','operateCondition':[[BC(o,'rowid',2,'7')]]}); f.set(Q2,{'name':'No'})
    MN=['The products it is about','Those with a later sequence','Those at the end of the section']; UN=['Their quantity','Their quantity (later sequence)','Their quantity (end of the section)']
    prev=Q1; ms=[]
    for i in range(3):
        m=by(MN[i]) or f.add(prev,13,MN[i],None,action='400',ws=OL)
        X=lambda fid,ft,cid,vals=(),src=0:C(m,13,'400',fid,ft,cid,vals,src)
        base=[X(N['orders'],29,'33',[V(st,N['orders'])],33),X(N['type'],11,'1',[PRO]),X(N['deliv'],36,'30'),X(N['down'],36,'30'),X(N['part'],29,'32'),X('6ab94354bd43f55762c4f665',6,'10',[{'value':'1'}]),X(N['qty'],6,'14',[R('least')]),X(N['qty'],6,'13',[R('most')])]
        F=base+[[X(N['seq'],6,'9',[R('same_seq')]),X(N['pos'],6,'12',[R('own_after')]),X(N['pos'],6,'11',[R('own_before')])],[X(N['seq'],6,'12',[R('mid_after')]),X(N['seq'],6,'11',[R('mid_before')])],[X(N['seq'],6,'9',[R('last_seq')]),X(N['pos'],6,'11',[R('last_before')])]][i]
        def g(d): d.update(appId=OL,execute=True,filters=[{"spliceType":1,"conditions":[F]}]); d['numberFieldValue']={**(d.get('numberFieldValue') or {}),'fieldValue':'200'}
        f.set(m,g); d=f.d(m); assert len(d['filters'])==1 and len(d['filters'][0]['conditions'])==1 and len(d['filters'][0]['conditions'][0])==len(F) and d['appId']==OL, d['filters']
        u=by(UN[i]) or f.add(m,ACTION,UN[i],None,action='2',ws=OL)
        f.set(u,{'selectNodeId':m,'appId':OL,'fields':[{'fieldId':N['qty'],'type':6,'fieldValue':f'${c}-qty$'}]}); prev=u; ms.append(m)
    v=by('Remember what was done') or f.add(u,ACTION,'Remember what was done',None,action='2',ws=OL)
    f.set(v,{'selectNodeId':st,'appId':OL,'fields':[{'fieldId':N['seen'],'type':36,'fieldValue':f'${c}-seen$'}]})
    f._read(); f.show()
    nm={x:k for k,x in N.items()}
    for b in f.d(m)['filters']: print(b['spliceType'],[(nm.get(x['filedId'],x['filedId']),x['conditionId'],[(z.get('value') and (z['value'].get('value') if isinstance(z['value'],dict) else z['value'])) or z.get('controlId') for z in x['conditionValues']]) for y in b['conditions'] for x in y])
    for a in(u,v): print([(nm[x['fieldId']],x['fieldValue']) for x in f.d(a)['fields']],f.d(a)['selectNodeId'])
    print([f.d(x)['numberFieldValue']['fieldValue'] for x in ms],[ (x['filedId'],x['conditionId']) for p in(P1,Q1) for y in f.d(p)['conditions'] for x in y])
    ok,t=f.check(); print(ok,t[-400:])
    if ok:
        r=_wf.publish(s,wid,True); i=wf_info(wid); print(r.get('isPublish'),i)
        change_log(kind='new workflow',id=wid,name=i['name'],finding='SALES-G4',lane='sales',what='optional sections',before='',after=i['version'])
finally: unlock(wid)
