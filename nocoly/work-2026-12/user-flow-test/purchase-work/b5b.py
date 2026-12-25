import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib as F
exec(open('purchase-work/b2r.py').read().split("r,d=det(")[0].split('import fixlib as F')[1])
SRC='6b2da331e4b29d3f7d8fea03'; W='6b2bcf70f628c04aa3ab6b4d'; RR='6ac325100e590eb436fe2eff'
rs,srch=det(SRC,'The first rule for this product and place'); rn,note=det(SRC,'One rule is there already'); by=F._fn.summarize_flow_nodes(F._fn.get_nodes(s,SRC),SRC)['nodes'][0]
f=Flow(W,'WMSB-B5','purchase')
try:
    st=f.rows[0]['id']; stn=f.rows[0]['name']; old=f.id('Unarchive') if len([1 for r in f.rows if r['name']=='Unarchive'])==1 else None
    A='Another active rule for its product and place'
    a=f.add(st,SEARCH,A,None,action='406',ws=RR)
    m=lambda o:json.loads(json.dumps(o).replace(rs['id'],a).replace(by['id'],st).replace('A reordering rule is made',stn).replace('The first rule for this product and place',A))
    cfg=m(srch); cfg.pop('name'); g=cfg['filters'][0]['conditions'][0]
    pc=copy.deepcopy(next(c for c in g if c['conditionId']=='33')); pc.update(filedId='rowid',filedValue='Record ID',filedTypeId=2,conditionId='2'); pc['conditionValues'][0].update(controlId='rowid',controlName='Record ID'); g.append(pc)
    f.set(a,cfg)
    b=f.add(a,BRANCH,'Is there one?',extra={'gatewayType':2}); f.show()
    print(json.dumps([(r['id'],r['name'],r['type'],r['depth']) for r in f.rows]))
    items=[r['id'] for r in f.rows if r['type']==2]; yes,no=items
    ry,py=[(r,F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,SRC,r['id'],2)))) for r in F._fn.summarize_flow_nodes(F._fn.get_nodes(s,SRC),SRC)['nodes'] if r['type']==2 and r['name']=='Yes'][0]
    c=m(py['conditions'][0][0]); print(json.dumps(c)[:400])
    f.set(yes,lambda d:d.update(name='Yes',operateCondition=[[c]])); f.set(no,lambda d:d.update(name='No'))
    k=f.id('Unarchive'); act=f.d(k)
    n=f.add(yes,CC,'One rule is there already'); nc=m(note); nc.pop('name'); nc['sendContent']=nc['sendContent'].replace('Change that one; the new rule','Archive that one first;').replace(' was archived.',' stays archived.')
    nc['accounts']=[{'type':6,'entityId':'5d39140d381d42d20db0c4da','entityName':'System','roleId':'triggeraid','roleTypeId':0,'roleName':'Initiator','controlType':26,'flowNodeType':100,'appType':100}]
    f.set(n,nc); print(f.d(n)['sendContent'], json.dumps(f.d(n)['accounts'])[:300])
    act.pop('name'); u=f.add(no,ACTION,'Unarchive it',None,action='2',ws=RR); f.set(u,act)
    f.remove(k,replaced=True); f.show(); print(json.dumps(f.d(yes).get('conditions'))[:300]); print(f.check()[1][:300])
    if len(sys.argv)<2: f.drop()
    else: f.publish([A,'Is there one?','Yes','No','One rule is there already','Unarchive'],'a reordering rule is not unarchived while another active one exists for its product and place; whoever pressed is told')
except Exception as e: print('ERR',type(e).__name__,e); f.drop()
