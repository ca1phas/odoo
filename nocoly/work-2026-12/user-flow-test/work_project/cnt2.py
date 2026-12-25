exec(open('work_project/cnt.py').read().split("A=collections")[0])
T=rows(ws_id('Tasks')); W=Sheet('Tasks'); k=lambda n:W.c(n)['controlId']
sid=lambda v:[x['sid'] for x in json.loads(v or '[]')]
seen={}
for r in R:
    for t in sid(r.get(c('Task'))): seen.setdefault(t,[]).append((rel(r.get(c('Stage'))),r.get(c('Change')),r.get(c('Date'))))
for r in T:
    st=(rel(r.get(k('Stage'))) or ['-'])[0]
    if st=='-' or any(str(r.get(k(n)))=='1' for n in ('Is Template','Project is a template (Service)','Main task is a template (Service)','Archived')): continue
    tot=sum(float(a[1] or 0) for a in seen.get(r['rowid'],[]) if a[0]==[st])
    if tot!=1: print('task',r.get(k('Title')),st,r['ctime'],r.get(k('Stage noted (Service)')),seen.get(r['rowid']))
for r in R:
    if not r.get(c('Date')) or not rel(r.get(c('Task'))) or not rel(r.get(c('Stage'))) : print('line',r['ctime'],r.get(c('Date')),rel(r.get(c('Task'))),rel(r.get(c('Stage'))),r.get(c('Change')),r.get(c('Task Name')))
