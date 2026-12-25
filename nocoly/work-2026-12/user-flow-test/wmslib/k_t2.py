import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn,_wf
REF='6b200b777b41a95eb722be20'
f=mk(F['t'],'trial'); PN='The product'; p=f.id(PN); c3=f.id('Sets it is a part of'); k=f.id('Join'); u=f.id('Say it')
n=f.add(c3,FORMULA,'Old either-or count',action='107',ws=BM); C1='Old either-or count'
base=lambda:[cond(n,C1,18,'107',bP,'Product',29,'33',[ref(p,PN,7,'406',vP,'Product')],1),cond(n,C1,18,'107',bT,'BoM Type',11,'9',KIT),cond(n,C1,18,'107',bA,'Active',36,'29')]
f.set(n,{'appId':BM,'appType':1,'actionId':'107','reportControlId':'','reportType':0,'nullZero':True,'execute':True,'filters':[{'spliceType':1,'conditions':[base()+[cond(n,C1,18,'107',bV,'Product Variant',29,'32',en=1)],base()+[cond(n,C1,18,'107',bV,'Product Variant',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1)]]}]})
def cj(d): d['code']="output = {t: 'all=' + input.a + ' one=' + input.b + ' part=' + input.c + ' old=' + input.o};"; d['inputDatas'].append({'name':'o','value':f'${n}-number_fx_id$'})
f.set(k,cj)
C2='Sets it is a part of'; had=set(f.nodes); f.add(u,BRANCH,'Is it a part of a set?',extra={'gatewayType':2}); ps=[r['id'] for r in f.rows if r['type']==PATH and r['id'] not in had]
c=[[{**cond(c3,C2,9,'107','number_fx_id','Result',6,'12',[{'value':'0'}]),'appType':11}]]
f.set(ps[0],lambda x:x.update(name='Part of a set',operateCondition=c,conditions=c)); f.set(ps[1],lambda x:x.update(name='Not part of one',operateCondition=[],conditions=[]))
L='The lines it is on'; l=f.add(ps[0],MANY,L,action='400',ws=BL)
f.set(l,{'appId':BL,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(l,L,13,'400',lC,'Component',29,'33',[ref(p,PN,7,'406','rowid','Record ID')],1),cond(l,L,13,'400',lT,'Bill Type (Service)',11,'9',KIT)]]}]})
B='Their bills of materials'; b=f.add(l,MANY,B,action='400',ws=BM)
f.set(b,{'appId':BM,'appType':1,'actionId':'400','execute':True,'filters':[{'spliceType':1,'conditions':[[cond(b,B,13,'400','rowid','Record ID',2,'9',[ref(l,L,13,'400',lB,'Bill of Materials')])]]}]})
x=f.add(b,SUB,'Those sets are counted again',ws=BM); f.set(x,{'appId':BM,'appType':1,'selectNodeId':b,'executeType':1,'subProcessId':F['sub'],'subProcessName':'Manufacturing Sub - How many sets the parts are enough for','nextExecute':False,'fields':[],'executeAllCount':50000})
print(re.sub(r'\s+',' ',f.check()[1])[:120]); print((_wf.publish(s,F['t'],True) or {}).get('isPublish'))
