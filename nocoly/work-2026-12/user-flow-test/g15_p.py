from fixlib import *
exec(open('r5_new.py').read().split('def finish')[0].split("LANE='service'")[1])
LANE='crm'; f=mk(open('g15b.id').read().strip(),'CRM-G15'); f.added=set(f.nodes)
T='6aad0f727d58b0f4493141c4'
N={'none':('6b2e3156e4b29d3f7deed381','No'),'yes':('6b2e3156e4b29d3f7deed382','Yes'),'p1':('6b2e315ae4b29d3f7deed3fe','The sales order'),'p2':('6b2e315ae4b29d3f7deed3ff','The document it credits'),'w1':('6b2e3166becccd95cfc987c2','One they are a member of'),'w2':('6b2e3166becccd95cfc987c3','One they lead')}
for r in f.rows:
    if r['type']==PATH and not r['name'] and r['id'] not in [v[0] for v in N.values()]: N[r['id']]=(r['id'],'It is posted' if f.det[r['id']].get('operateCondition') or f.det[r['id']].get('conditions') else 'Not yet')
WANT={'6b2e30204c38d63d3e83fccf':'31','6ab2cbf2e43d174ab3cd77aa':'33','6ab0c0e7bd43f55762c783cb':'31','6aad0f72bd43f55762c7580f':'3'}
st=[i for i,x in f.nodes.items() if x['type']==START][0]
def fix(d,i):
    k='operateCondition' if d.get('operateCondition') else 'conditions'
    cs=[c for b in d.get('filters') or [] for a in b['conditions'] for c in a]+[c for a in d.get(k) or [] if isinstance(a,list) for c in a]
    for c in cs:
        w=WANT.get(c['filedId'])
        if w: 
            if i==N['none'][0]: w='32'
            c['conditionId']=w
            if w in('31','32'): c['conditionValues']=[]
    if 'operateCondition' in d or 'conditions' in d: d['operateCondition']=d['conditions']=d.get(k) or []
for i,r in list(f.nodes.items()):
    nm=next((n for a,n in N.values() if a==i),None)
    if r['type'] in(PATH,SEARCH):
        def ch(d,i=i,nm=nm,t=r['type']):
            fix(d,i)
            if nm: d['name']=nm
            if t==SEARCH and d.get('appId')==T: d['sorts']=[{"controlId":"ctime","controlType":16,"isAsc":True}]
        f.set(i,ch)
opt=lambda k,v:{'value':{'key':k,'value':v}}
c=[[cond(st,0,'6aa9f847e54d2a34fa4dfeee','Type',11,'1',[opt('af9b889e-8e84-41ba-ac42-39a1b7a26039','Customer Invoice'),opt('eab71e3d-2d43-4cd3-af65-28c3f35ebd8c','Customer Credit Note'),opt('82d8153e-55f1-4482-9990-7a8071f0a1b3','Sales Receipt')])]]
f.set(st,lambda d:d.update(operateCondition=c)); _fn.update_node_name(s,f.wid,st,'A customer document is made or changed')
if 'Add up what the team invoiced' not in [r['name'] for r in f.rows]:
    t=f.id('Its team'); g=f.add(t,SUB,'Add up what the team invoiced',ws=T); f.set(g,{'appId':T,'appType':1,'selectNodeId':t,'executeType':3,'subProcessId':'6b2e308de4b29d3f7deeb984','subProcessName':'CRM Sub - What a sales team invoiced this month','nextExecute':False,'executeAllCount':50000})
f._read()
