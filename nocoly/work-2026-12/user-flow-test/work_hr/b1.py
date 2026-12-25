import sys; sys.path.insert(0,'.')
from fixlib import *
F=('HR-B1','hr')
pc=Sheet('Product Categories'); w=Sheet('Departments',*F)
def cp(n,**k):
    c=copy.deepcopy(pc.c(n)); 
    for x in('controlId','sourceControl','deleteTime','lastEditTime','sectionId'): c.pop(x,None)
    c.update(k); return c
key=next(c for c in pc.controls if c['type']==32 and '$rowid$' in (c.get('dataSource') or ''))
fx=lambda e: json.dumps({"type":"mdfunction","expression":e,"status":1})
n=w.add([cp(key['controlId'],controlName='Record key (Service)',alias='x_hr__record_key',fieldPermission='011',row=9,col=0,size=6)],'helper: the record id as text'); k=n['Record key (Service)']
n=w.add([cp('Path',controlName='Path (Service)',alias='x_hr__path',dataSource=fx(f'CONCAT("",${k}$,"/")'),row=9,col=1,size=6)],'helper: the department and everything above it'); p=n['Path (Service)']
n=w.add([cp("Parent's path",controlName="Parent's path (Service)",alias='x_hr__parent_path',dataSource=f"${w.c('Parent Department')['controlId']}$",sourceControlId=p,row=10,col=0,size=6)],"helper: the parent's path"); q=n["Parent's path (Service)"]
w.load()
def ch(c):
    fl=json.loads(c['advancedSetting']['filters']); o=json.loads(pc.c('Parent Category')['advancedSetting']['filters'])[0]
    assert fl[1]['controlId']=='rowid'; o['controlId']=p; fl[1]=o; c['advancedSetting']['filters']=json.dumps(fl)
w.change({p:{'dataSource':fx(f'CONCAT("",${q}$,${k}$,"/")')},'Parent Department':ch},'Parent Department leaves out the departments below this one')
print(k,p,q)
