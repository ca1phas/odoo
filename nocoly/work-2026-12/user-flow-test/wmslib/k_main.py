import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
f=Flow('6b10cb2537de72479dc8ce27','MRP-B13','wms')
try:
    PN='The product'; p=f.id(PN); C1='Is it a set itself?'; C2='Sets it is a part of'
    code='Work out the two figures'; before=f.rows[[r['name'] for r in f.rows].index(code)-1]['id']
    C1b='Is it a set in this variant?'
    kit=lambda n,nm:[cond(n,nm,18,'107',bP,'Product',29,'33',[ref(p,PN,7,'406',vP,'Product')],1),cond(n,nm,18,'107',bT,'BoM Type',11,'9',KIT),cond(n,nm,18,'107',bA,'Active',36,'29')]
    def count(after,nm,last):
        n=f.add(after,FORMULA,nm,action='107',ws=BM); f.set(n,{'appId':BM,'appType':1,'actionId':'107','reportControlId':'','reportType':0,'nullZero':True,'execute':True,'filters':[{'spliceType':1,'conditions':[kit(n,nm)+[last(n,nm)]]}]}); return n
    n=count(before,C1,lambda n,nm:cond(n,nm,18,'107',bV,'Product Variant',29,'32',en=1))
    n2=count(n,C1b,lambda n,nm:cond(n,nm,18,'107',bV,'Product Variant',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1))
    def ch(d):
        c=d['code']
        assert c.count("write: same ? '' : '1'")==1 and 'input.kit' not in c
        d['code']=c.replace('output = {onhand:',"// a set has no figures of its own: they follow its parts (kit, kitv: how many bills make it a set)\nif (num(input.kit) + num(input.kitv) > 0) same = true;\noutput = {onhand:")
        d['inputDatas'] += [{'name':'kit','value':f'${n}-number_fx_id$'},{'name':'kitv','value':f'${n2}-number_fx_id$'}]
    f.set(code,ch)
    w=f.id('Write the two figures')
    k=f.add(w,FORMULA,C2,action='107',ws=BL)
    f.set(k,{'appId':BL,'appType':1,'actionId':'107','reportControlId':'','reportType':0,'nullZero':True,'execute':True,'filters':[{'spliceType':1,'conditions':[[cond(k,C2,18,'107',lC,'Component',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1),cond(k,C2,18,'107',lT,'Bill Type (Service)',11,'9',KIT)]]}]})
    had=set(f.nodes); f.add(k,BRANCH,'Is it a part of a set?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]
    c=[[{**cond(k,C2,9,'107','number_fx_id','Result',6,'12',[{'value':'0'}]),'appType':11}]]
    f.set(ps[0],lambda x:x.update(name='Part of a set',operateCondition=c,conditions=c)); f.set(ps[1],lambda x:x.update(name='Not part of one',operateCondition=[],conditions=[]))
    L='The lines it is on'; l=f.add(ps[0],MANY,L,action='400',ws=BL)
    f.set(l,{'appId':BL,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(l,L,13,'400',lC,'Component',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1),cond(l,L,13,'400',lT,'Bill Type (Service)',11,'9',KIT)]]}]})
    B='Their bills of materials'; b=f.add(l,MANY,B,action='400',ws=BM)
    f.set(b,{'appId':BM,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(b,B,13,'400','rowid','Record ID',2,'9',[ref(l,L,13,'400',lB,'Bill of Materials')])]]}]})
    x=f.add(b,SUB,'Those sets are counted again',ws=BM); f.set(x,{'appId':BM,'appType':1,'selectNodeId':b,'executeType':1,'subProcessId':F['sub'],'subProcessName':'Manufacturing Sub - How many sets the parts are enough for','nextExecute':False,'fields':[],'executeAllCount':50000})
    print([r['name'] for r in f.rows]); print([(i['name'],i['value']) for i in f.d(code)['inputDatas']][-2:]); print(f.code(code)[-420:])
    if 'go' in sys.argv: print('version', f.publish([C1,C1b,C2,code,'Is it a part of a set?','Part of a set','Not part of one',L,B,'Those sets are counted again'],'the sets a product is a part of are counted again; a set takes no figures from its own moves'))
    else: f.drop()
except BaseException as e: print('ERR',repr(e)[:900]); f.drop()
