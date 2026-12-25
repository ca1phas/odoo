from fixlib import *
f=Flow('6b2ac7c9f628c04aa3d501c9','PRJ-B23','service'); AL=ws_id('Analytic Lines'); HF='6b2ac7b1ee32e0febcf08360'
try:
    a,b=f.id('Its hours from the last time'),f.id('The hours of the project in these days'); src=copy.deepcopy(f.d(b))
    print([(c['filedValue'],c['conditionId']) for g in src['filters'][0]['conditions'] for c in g])
    NM='The hours on this sheet'; n=f.add(b,MANY,NM,action='400',ws=AL); fl=copy.deepcopy(src['filters'])
    for q in fl:
        for g in q['conditions']:
            for c in g: c.update(nodeId=n,nodeName=NM,actionId='400')
    f.set(n,{'appId':AL,'appType':1,'actionId':'400','filters':fl,'sorts':src.get('sorts') or [],'executeType':2})
    def ch(d): d['fields']=[x for x in d['fields'] if x['fieldId']!=HF]+[{'fieldId':HF,'type':29,'enumDefault':2,'nodeAppType':1,'nodeAppId':AL,'nodeId':n,'sureNodeId':n,'fieldValueId':'','nodeName':NM,'nodeTypeId':13,'nodeActionId':'400'}]
    f.set('Note the figures of the project',ch)
    f.remove(a,replaced=True); f.remove(b,replaced=True)
    f.show(); d=f.d(NM); print([(c['filedValue'],c['conditionId'],c['conditionValues'][:1] and c['conditionValues'][0].get('controlName')) for c in d['filters'][0]['conditions'][0]])
    print([{k:v for k,v in x.items() if k in('fieldId','nodeId','nodeName','isClear')} for x in f.d('Note the figures of the project')['fields'] if x['fieldId']==HF])
    f.publish([NM,'Note the figures of the project','Its hours from the last time','The hours of the project in these days'],'a sheet lists its own hours and leaves those of other sheets alone')
except BaseException: f.drop(); raise
