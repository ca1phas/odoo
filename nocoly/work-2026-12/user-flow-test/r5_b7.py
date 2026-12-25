from fixlib import *
w=Sheet('Project Updates','PRJ-B7','service'); p=Sheet('Projects'); t=Sheet('Tasks')
base=copy.deepcopy(t.c('Project uses milestones')); N='Status of the project (Service)'; x=p.c('Status'); st_=w.c('Status')
for k in('sourceControl','controlId'): base.pop(k,None)
base.update(controlName=N,dataSource='$6b29ff9b60452c88e554e82a$',sourceControlId=x['controlId'],sourceControlType=x['type'],enumDefault=1,strDefault='00',alias='x_project_status',row=st_['row'],col=st_['col'],size=6,sectionId=st_.get('sectionId') or '',desc='',fieldPermission='011')
if not [c for c in w.controls if c['controlName']==N]: w.add([base],'the status of the project, read by the default of Status')
c=w.c(N); print({k:c.get(k) for k in('controlId','type','dataSource','sourceControlId','strDefault','fieldPermission','row')})
i=c['controlId']
fn=json.dumps({'type':'mdfunction','expression':f'IF(OR(ISBLANK(${i}$),${i}$=="Set Status"),"On Track",${i}$)','status':1})
def ch(c):
    c['advancedSetting'].update(defsource='',defaulttype='1',defaultfunc=fn)
w.change({'Status':ch,**({N:{'row':max(q['row'] for q in w.controls if q['row']<9999)+1,'col':0}} if c['row']==9999 else {})},'a new update starts with the status of the last one, On Track when there is none')
