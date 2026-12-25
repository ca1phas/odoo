from r5_new import *
T=ws_id('Tasks'); w=Sheet('Tasks'); mid=w.c('Milestone')['controlId']; N='Milestone of its sub-tasks (Service)'; NT=w.c(N)['controlId']; PAR=w.c('Parent Task')['controlId']
W1='6b2e2509ffa867db9173b94e'; X='6b2e2526fde3866cd8d52bc4'
x=Flow(X,'PRJ-B6',LANE); src=x.d('Its open sub-tasks'); sub=x.d('Each takes it'); note=x.d('Note the milestone'); none=x.d('Note that there is none'); unlock(X)
f=Flow(W1,'PRJ-B6',LANE)
try:
    s0=next(i for i,r in f.nodes.items() if r['type']==START)
    def deeper(after,tag,last,lname):
        l=f.add(after,MANY,f'Its own open sub-tasks{tag}',action='400',ws=T)
        def ch(d):
            c=copy.deepcopy(src['filters'])
            txt=json.dumps(c).replace(x.id('Its open sub-tasks'),l).replace(next(i for i,r in x.nodes.items() if r['type']==START),s0).replace('A task gets a milestone, or another one, or none','A sub-task is made').replace('"Its open sub-tasks"',f'"Its own open sub-tasks{tag}"')
            d.update(appId=T,appType=1,actionId='400',filters=json.loads(txt),executeType=2)
        f.set(l,ch)
        g=f.add(l,SUB,f'Each of them does the same{tag}',ws=T)
        f.set(g,{'appId':T,'appType':1,'selectNodeId':l,'executeType':2,'subProcessId':W1,'subProcessName':f.info['name'],'nextExecute':True,'executeAllCount':50000})
        u=f.add(g,ACTION,lname,action='2',ws=T)
        fl=json.loads(json.dumps(last['fields']).replace(next(i for i,r in x.nodes.items() if r['type']==START),s0).replace('A task gets a milestone, or another one, or none','A sub-task is made'))
        if tag=='': # the milestone it just took = the main task's
            t=f.d("It takes the main task's milestone")['fields']; fl=copy.deepcopy(t); fl[0]['fieldId']=NT; fl[0]['alias']='x_subtask_milestone'
        f.set(u,{'appId':T,'appType':1,'actionId':'2','selectNodeId':s0,'executeType':0,'fields':fl})
    deeper("It takes the main task's milestone",'',note,'Note the milestone')
    deeper('It has no milestone any more',' (none)',none,'Note that there is none')
    f.show(); f.diff()
    if 'pub' in sys.argv: f.publish(['Its own open sub-tasks','Each of them does the same','Note the milestone','Its own open sub-tasks (none)','Each of them does the same (none)','Note that there is none'],'the milestone goes on to the sub-tasks of the sub-task')
    else: f.drop()
except BaseException as e:
    print('ERR',repr(e)[:800]); f.drop()
