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
    f.set(st,{'appId':OL,'appType':1,'triggerId':'2','assignFieldIds':[N['opt']]})
    sc=lambda i,ft,cid,v=():{"nodeId":st,"nodeName":'Optional Line is ticked or unticked on a heading',"nodeType":0,"appType":1,"filedId":N[i],"filedValue":i,"sourceType":0,"filedTypeId":ft,"enumDefault":0,"conditionId":cid,"conditionValues":list(v)}
    f.set(st,{'name':'Optional Line is ticked or unticked on a heading','operateCondition':[[sc('type',11,'1',[SEC,SUBS]),sc('opt',36,'29')],[sc('type',11,'1',[SEC,SUBS]),sc('seen',36,'29')]]})
    h=by('The headings of the order') or f.add(st,13,'The headings of the order',None,action='400',ws=OL)
    f.set(h,lambda d:d.update(appId=OL,execute=True,filters=[{"spliceType":1,"conditions":[[C(h,13,'400',N['orders'],29,'33',[V(st,N['orders'])],33),C(h,13,'400',N['type'],11,'1',[SEC,SUBS])]]}]))
    c=by('What does it ask for?') or f.add(h,CODE,'What does it ask for?',None,action='102')
    T=lambda x:f'${st}-{N[x]}$'; HH=lambda x:f'${h}-{N[x]}$'
    ins=[('type',T('type')),('seq',T('seq')),('pos',T('pos')),('opt',T('opt')),('seen',T('seen')),('h_seq',HH('seq')),('h_pos',HH('pos')),('h_type',HH('type'))]
    f.set(c,lambda d:d.update(code=open('work-sales/opt.js').read(),inputDatas=[{'name':a,'value':b} for a,b in ins]))
    f.results(c,{'type':'Section','opt':'1','seq':'10','pos':'5'})
    f._read(); f.show(); 
    print(json.dumps([[(x['filedId'][-6:],x['conditionId'],len(x['conditionValues'])) for x in g] for g in f.d(st)['operateCondition']])); print([x['name'] for x in f.d(c)['inputDatas']])
    ok,t=f.check(); print(ok); assert ok
    r=_wf.publish(s,wid,True); i=wf_info(wid); print(r.get('isPublish'),i['version']); change_log(kind='workflow',id=wid,name=i['name'],finding='SALES-G4',lane='sales',what='starts only for a heading that is or was optional, to save runs',before='',after=i['version'])
finally: unlock(wid)
