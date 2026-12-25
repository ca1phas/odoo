import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
NOTICE=27
f=Flow('6b2034399f49f7a967ff405e','HR-B6','hr'); TR=f.id('Trigger by button')
def cond(fid,name): return {'nodeId':TR,'nodeName':'Trigger by button','nodeType':0,'appType':1,'actionId':'','filedId':fid,'filedValue':name,'sourceType':0,'filedTypeId':6,'enumDefault':5,'conditionId':'12','conditionValues':[{'value':'0'}]}
try:
    nt=f.nodes[f.id('Not refused')]['type']; old=f.d('Not refused'); y=[i for i,r in f.nodes.items() if r['name']=='Yes'][0]
    had=set(f.nodes); g=f.add(y,BRANCH,'Are its days taken?',None,extra={'gatewayType':2,'moveType':2}); ps=[r['id'] for r in f.rows if r['id'] not in had and r['type']==PATH]
    f.show()
    r=f.set(ps[0],lambda d:(d.pop('conditions',None),d.update(name='Some are taken',operateCondition=[[cond('6b2032456833155b66a64712','Time off Taken')],[cond('6b2aa1a2bb0a1fd6d9c2248d','Hours Taken')]])))
    print([[(c['filedValue'],c['conditionId'],c['filedTypeId'],[v.get('value') for v in c['conditionValues']]) for c in x] for x in r['conditions']])
    f.set(ps[1],lambda d:(d.pop('conditions',None),d.update(name='None is taken',operateCondition=[])))
    n=f.add(ps[0],nt,'Not refused: days are taken',None)
    new={k:v for k,v in old.items() if k in('appType','accounts','showTitle','formProperties')}
    new['sendContent']='$'+TR+'-6b2032236833155b66a646c8$ was not refused. You cannot reduce the duration below the duration of leaves already taken by the employee. Refuse the approved time off first.'
    f.set(n,new); print(json.dumps(f.d(n),ensure_ascii=False)[:600])
    f.show(); print(f.check()[0], f.check()[1][:300])
    if '--publish' in sys.argv: f.publish(['Are its days taken?','Some are taken','None is taken','Not refused: days are taken'],'An allocation whose days are taken cannot be refused; the person who pressed is told why')
    else: f.drop()
except BaseException:
    import traceback; traceback.print_exc(); f.drop()
