from fixlib import *
import r5_new as N; N.LANE='sales2'
B='fixes/backup/6b2b4168ffa867db91f36f7f.25163826.json'; b=json.load(open(B))
f=N.mk('6b2b4168ffa867db91f36f7f','PRJ-B21, PRJ-B1, PRJ-B10'); f.before=b['details']; f.info=b['info']; f.backup=B
def sh(n):
    d=f.d(n); print('##',d['name'],json.dumps([[ (c['filedId'][-4:],c['filedTypeId'],c['conditionId'],[ (v.get('nodeName') or '')[:20]+':'+str(v.get('controlId') or v.get('value')) for v in c['conditionValues']]) for c in a] for a in (d.get('conditions') or (d.get('filters') or [{}])[0].get('conditions') or [])]))
    for x in d.get('fields') or []:
        if x.get('fieldValue') or x.get('nodeId'): print('   ',x['fieldId'][-4:],x['type'],x.get('alias'),str(x['fieldValue'])[-60:],x.get('nodeName'),x.get('fieldValueId')[-4:] if x.get('fieldValueId') else '')
for n in ['Yes, a task template','The task template','The new task','The task is a copy of its template','Yes, sub-tasks',"The template's sub-tasks",'The same sub-tasks','Yes, by milestones','The milestone it has','The project of its milestones','Make its milestone','That task','The task belongs to the milestone']: sh(n)
new=[n for n in f.diff(quiet=True)]
if sys.argv[1:]==['go']: f.publish(new,'projects start as Set Status; a task is made from its task template; a service invoiced by milestones gets its milestone')
