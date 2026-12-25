from fixlib import *
def lst(n):
    w=Sheet(n); print('==',n,w.id)
    cs=w.info(); 
    import inspect
    return w
w=Sheet('Activity Plans')
print([k for k in w.__dict__])
c=w.c('Activities To Create'); print(json.dumps({k:v for k,v in c.items() if k!='relationControls'},ensure_ascii=False)[:3000])
for n in ['Activity Plan Steps','Sales Teams']:
    x=Sheet(n); 
    cl=getattr(x,'ctrls',None) or getattr(x,'controls',None)
    print('==',n,x.id)
    for k in sorted(cl,key=lambda k:(k.get('row',0),k.get('col',0))): print(k['controlId'],k['type'],k['controlName'],k.get('alias'),k.get('fieldPermission'),k.get('row'),k.get('col'),k.get('size'),k.get('sectionId'),(k.get('dataSource') or '')[:50],(k.get('sourceControlId') or ''))
    print([v['name'] for v in x.views()])
