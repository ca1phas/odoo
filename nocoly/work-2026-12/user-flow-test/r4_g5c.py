from g7_lib import *
i=json.load(open('g7_sub.json')); U,a,b=i['U'],i['a'],i['b']
f=Flow(U,'CRM-G5','crm')
def rowref(n,name,ctrl='rowid',cn='Record ID'): return dict(nodeAppType=1,nodeAppId=L,nodeId=n,sureNodeId=n,nodeName=name,nodeTypeId=7,nodeActionId='406',fieldValueId=ctrl,fieldValueName=cn,fieldValue='')
VB=ref(b,'The opportunity that stays','rowid','Record ID',7,1,'406')
names=[]
try:
    prev=f.id('It takes the Expected Closing when it has none')
    for title,fl in (('Job Position',['Job Position']),('Website',['Website']),('Address',['Street','Street 2','City','ZIP','Country','State'])):
        nm=f'It takes the {title} when it has none'; names.append(nm); fs=[]; cc=[]
        nid=f.add(prev,MANY,nm,action='412',ws=L)
        cc=[cond(nid,13,'412','rowid','1',[VB],nm)]
        for n in fl:
            c0=F[fid(n)]; cc.append(cond(nid,13,'412',c0,'32' if c0['type']==29 else '8',[],nm))
            x={'fieldId':c0['controlId'],'type':c0['type'],'enumDefault':c0.get('enumDefault',0)}
            x.update({**rowref(a,'The opportunity that goes',c0['controlId'],n),'fieldValueType':c0['type']} if c0['type']==29 else {'fieldValue':f"${a}-{c0['controlId']}$"}); fs.append(x)
        f.set(nid,{'appId':L,'appType':1,'actionId':'412','filters':[{'spliceType':1,'conditions':[cc]}],'fields':fs,'executeType':2}); prev=nid
    f.publish(names,'a merged opportunity gives its address, website and job position when the other has none')
    d=f.det
except BaseException as e: print('ERR',e); f.drop(); raise
for n in names: x=f.d(n); print(n,[(c['filedValue'],c['conditionId']) for q in x['filters'] for g in q['conditions'] for c in g],[(y['fieldId'][-4:],y.get('fieldValue'),y.get('fieldValueId')) for y in x['fields'] if y.get('fieldValue') or y.get('fieldValueId')])
