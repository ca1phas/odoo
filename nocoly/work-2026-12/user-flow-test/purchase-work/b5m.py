import sys; sys.path.insert(0,'.')
from fixlib import *
from fixlib import _fn,_wf,_clean
def rows(w): return _fn.summarize_flow_nodes(_fn.get_nodes(s,w),w)['nodes']
def det(w,i,t): d=_fn.get_node_detail(s,w,i,t); return _clean(d.get('data',d))
SRC='6b2da331e4b29d3f7d8fea03'; RR=ws_id('Reordering Rules'); LOC='6ac3276c91143e1169ecc265'
src={r['name']:(r,det(SRC,r['id'],r['type'])) for r in rows(SRC) if r['type'] in (0,1,2,6,7,27)}
N='Inventory - A reordering rule moved to a place that has one already is archived'
r=subprocess.run(['hap','--profile','nocoly','workflow','create','-a',APP,'--type','worksheet','-n',N,'-d','A reordering rule gets another location where its product has an active rule already: the changed rule is archived and whoever changed it is told.','--json'],capture_output=True,text=True)
d=json.loads(r.stdout); d=d.get('data',d); w=d.get('id') if isinstance(d,dict) else d; print('WID',w); open('purchase-work/b5m.id','w').write(w)
st=rows(w)[0]; S0=src['A reordering rule is made']; ids={S0[0]['id']:st['id']}
names={'A reordering rule is made':'The location of a reordering rule changes','The first rule for this product and place':'Another active rule for this product and place','Archive the new rule':'Archive the changed rule'}
def sw(o):
    t=json.dumps(o,ensure_ascii=False)
    for a,b in ids.items(): t=t.replace(a,b)
    for a,b in names.items(): t=t.replace('"'+a+'"','"'+b+'"')
    return json.loads(t)
c0=sw(S0[1]); _fn.save_node(s,w,st['id'],0,{'appId':RR,'appType':1,'triggerId':'4','assignFieldIds':[LOC],'operateCondition':c0['operateCondition'],'returns':[]},name=names['A reordering rule is made'])
def new(after,typ,name,action='',ws='',extra=None):
    had={r['id'] for r in rows(w)}; _fn.add_node(s,w,typ,after,name=name,action_id=action,app_id=ws,extra=extra); return [r for r in rows(w) if r['id'] not in had]
q=new(st['id'],7,names['The first rule for this product and place'],'406',RR)[0]['id']; Q=src['The first rule for this product and place']; ids[Q[0]['id']]=q
c=sw(Q[1]); g=c['filters'][0]['conditions'][0]
own=copy.deepcopy([x for x in src['Yes'][1]['conditions'][0] if x['conditionId']=='2'][0]); own=sw(own); own.update(nodeId=q,nodeName=names['The first rule for this product and place'],nodeType=7,actionId='406',filedId='rowid',filedValue='Record ID'); g.append(own); c.pop('name'); c.update(appId=RR,appType=1,actionId='406')
_fn.save_node(s,w,q,7,c,name=names['The first rule for this product and place'])
br=new(q,1,'Is there one?','','',{'gatewayType':2}); b=[x for x in br if x['type']==1][0]['id']; y,n=sorted(x['id'] for x in br if x['type']==2)
yc=[sw(x) for x in src['Yes'][1]['conditions'][0] if x['conditionId']=='7']
_fn.save_node(s,w,y,2,{'operateCondition':[yc]},name='Yes'); _fn.update_node_name(s,w,y,'Yes'); _fn.save_node(s,w,n,2,{'operateCondition':[]},name='No'); _fn.update_node_name(s,w,n,'No')
a=new(y,6,names['Archive the new rule'],'2',RR)[0]['id']; c=sw(src['Archive the new rule'][1]); c.pop('name'); c.update(appId=RR,appType=1,actionId='2',selectNodeId=st['id']); _fn.save_node(s,w,a,6,c,name=names['Archive the new rule'])
m=new(a,27,'One rule is there already')[0]['id']; c=sw(src['One rule is there already'][1]); c.pop('name'); c['sendContent']=c['sendContent'].replace('the new rule','the rule').replace('was archived','was archived when its location changed'); _fn.save_node(s,w,m,27,c,name='One rule is there already')
