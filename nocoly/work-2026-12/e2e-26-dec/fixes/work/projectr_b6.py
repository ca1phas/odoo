"""E2E-PRJ-B6: a relation field of a list reaches a code step as the names of the records, not as their ids"""
from projectr_lib import *
W='6b2b0e9ee4b29d3f7dfa2f49'; C='Is it one project?'
f=Flow(W,'E2E-PRJ-B6','projectr'); say([(i['name'],i['value']) for i in f.d(C)['inputDatas']])
code=f.code(C)
def ch(d):
    for i in d['inputDatas']:
        if i['name']=='tasks': i['value']=i['value'].replace('-6b201cbbe65be97d24838926$','-6b2a88484c38d63d3e7f42fc$')
    d['code']=code.replace('tasks (the projects of the tasks)','tasks (the project of each task, as its record id: Project it was in; the field Project itself would give the names)')
f.set(C,ch); say([(i['name'],i['value']) for i in f.d(C)['inputDatas']],[c['controlId'] for c in f.d(C).get('controls') or []]); say(f.check()[0])
f.publish([C],'the project of a task that names the order line is read by its record id: until now the step got its name and found no project')
