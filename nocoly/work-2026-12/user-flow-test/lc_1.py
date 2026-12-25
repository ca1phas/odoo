# PRJ-B19: a new project whose marker is already its own is no copy (another workflow can write the marker first)
from lc import *
f=Flow('6b2dfc68ffa867db915e1baf','PRJ-B19','project')
try:
    st='6b2dfc68ffa867db915e1bd9'
    def ch(d):
        c=d.pop('conditions'); a=c[0][0]; assert len(c)==1 and len(c[0])==1 and a['conditionId']=='7'
        b=copy.deepcopy(a); b.update(conditionId='2',conditionValues=[{'nodeId':st,'nodeName':'A project is made','nodeType':0,'appType':1,'actionId':'','controlId':'rowid','controlName':'Record ID','sourceType':0,'sureNodeId':st}])
        c[0].append(b); d['operateCondition']=c
    f.set('Yes: it names the first one',ch)
    print(json.dumps(f.d('Yes: it names the first one')['conditions'],ensure_ascii=False)[:1500])
    f.diff()
    f.publish(['Yes: it names the first one'],'a new project whose own marker was already written is not taken for a copy of itself')
except BaseException: f.drop(); raise
