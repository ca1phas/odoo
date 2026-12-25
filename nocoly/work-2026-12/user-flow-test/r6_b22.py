from r5_new import *
L=Sheet('Task Stage Changes','PRJ-B22',LANE); a=L.c('Task archived (Service)')
i=s.api_call('Worksheet','GetWorksheetInfo',{'worksheetId':L.id if isinstance(L.id,str) else ws_id('Task Stage Changes'),'getTemplate':True,'appId':APP}); i=i.get('data',i)
print({k:v for k,v in next(c for c in i['template']['controls'] if c['controlId']==a['controlId']).items() if v not in ('',None,[],False,0,{})})
P=Sheet('Projects').c('Is Template')['controlId']; T=Sheet('Tasks').c('Is Template')['controlId']; PJ=L.c('Project')['controlId']; TK=L.c('Task')['controlId']
want=[('Project is a template (Service)','x_log__project_template',PJ,P),('Task is a template (Service)','x_log__task_template',TK,T)]
if 'go' in sys.argv:
    have={c['controlName'] for c in L.controls}; new=[]
    for n,al,rel,src in want:
        if n in have: continue
        x=copy.deepcopy(a); x.pop('controlId',None); x.update(controlName=n,alias=al,dataSource=f'${rel}$',sourceControlId=src,fieldPermission='011',row=9999,col=0,size=6); new.append(x)
    if new: L.add(new,'is the project, or the task, of this line a template'); time.sleep(5)
    L=Sheet('Task Stage Changes','PRJ-B22',LANE)
    for c in L.controls:
        if c['type']==30: print(c['controlId'],c['controlName'],c['dataSource'],c['sourceControlId'],c['fieldPermission'],c.get('strDefault'),c.get('sourceControlType'))
