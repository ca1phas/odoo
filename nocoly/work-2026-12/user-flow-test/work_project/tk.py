import json,collections as C
T=json.load(open('work_project/tasks.json'))
on=lambda v:str(v) in('on','1','True','true')
v=[t for t in T if not any(on(t.get(k)) for k in('Is Template','Archived','Project is a template (Service)','Main task is a template (Service)'))]
o=[t for t in v if t['State'] not in('Done','Cancelled')]
print(len(v),'open',len(o),'late',[ (t['Title'][:20],t['Deadline']) for t in o if t['Deadline'] and t['Deadline']<'2026-12-25 00:14'],'done',sum(t['State']=='Done' for t in v))
print('stage',C.Counter(t['Stage'] or '-' for t in o)); print('assignee',C.Counter(t['Assignees'] or '-' for t in o)); print('dl',C.Counter((t['Deadline'] or '-')[:7] for t in o)); print('age',C.Counter(t['_created'][:7] for t in o))
print('proj',C.Counter((t['Project'].replace('TEST UAT PROJECT ','@')[:20],t['Stage']) for t in o if '@' in t['Project'].replace('TEST UAT PROJECT ','@')))
print('stage all',C.Counter(t['Stage'] or '-' for t in T if not on(t.get('Archived'))), C.Counter(t['Stage'] or '-' for t in v))
