import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn
g=mk(F['sub'],'sub'); MV=ws_id('Stock Moves'); ST=ws_id('Stock'); mP='6ac327555e337edf2bf1bf62'
if any(r['name']=='It has none of its own' for r in g.rows) and not any('ever had' in r['name'] for r in g.rows):
    g.remove('It has none of its own',replaced=True)
    M='The product that was a set'; m=g.id(M)
    sP=[c['controlId'] for c in Sheet('Stock').controls if c['controlName']=='Product'][0]
    def count(after,name,ws,pid):
        n=g.add(after,FORMULA,name,action='107',ws=ws)
        g.set(n,{'appId':ws,'appType':1,'actionId':'107','reportControlId':'','reportType':0,'nullZero':True,'filters':[{'spliceType':1,'conditions':[[cond(n,name,18,'107',pid,'Product',29,'33',[ref(m,M,13,'400','rowid','Record ID')],1)]]}]}); return n
    a=count(m,'Moves it ever had of its own',MV,mP); b=count(a,'Stock lines it ever had of its own',ST,sP)
    had=set(g.nodes); g.add(b,BRANCH,'Had it any of its own?',extra={'gatewayType':2}); ps=[r['id'] for r in g.rows if r['type']==PATH and r['id'] not in had]
    z=lambda n,nm,v,c:{**cond(n,nm,9,'107','number_fx_id','Number',6,c,[{'value':v}])}
    c=[[z(a,'Moves it ever had of its own','0','9'),z(b,'Stock lines it ever had of its own','0','9')]]
    g.set(ps[0],lambda x:x.update(name='Never: it counts nothing now',operateCondition=c,conditions=c)); g.set(ps[1],lambda x:x.update(name='Yes: its own moves keep its figures',operateCondition=[],conditions=[]))
    u=g.add(ps[0],ACTION,'It has none of its own',action='2',ws=PV); g.set(u,{'appId':PV,'appType':1,'actionId':'2','selectNodeId':m,'executeType':0,'fields':[{'fieldId':i,'type':6,'fieldValue':'0'} for i in (vH,vFc,vX)]})
g.show()
for n in g.rows:
    if n['name'] in('Moves it ever had of its own','Stock lines it ever had of its own') or n['name'].startswith('Never'): print(json.dumps({k:v for k,v in g.det[n['id']].items() if v not in(None,'',[],False)},ensure_ascii=False)[:1300])
