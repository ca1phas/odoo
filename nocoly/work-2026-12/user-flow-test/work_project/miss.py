exec(open('work_project/cnt.py').read().split("A=collections")[0])
def q(fc):
    out=[];p=1
    while True:
        r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':S.id if isinstance(S.id,str) else ws_id('Task Stage Changes'),'appId':APP,'viewId':ws_id('Task Stage Changes'),'pageIndex':p,'pageSize':200,'searchType':1,'filterControls':fc,'status':1}); r=r.get('data',r); r=r.get('data',r) if isinstance(r,dict) else r; out+=r;p+=1
        if len(r)<200: return {x['rowid'] for x in out}
F=lambda n:{'controlId':c(n),'dataType':36,'spliceType':1,'filterType':6,'dateRange':0,'dateRangeType':0,'value':'1','values':['1'],'minValue':'','maxValue':'','isAsc':False,'dynamicSource':[]}
al={r['rowid']:r for r in R}
for n in ('Task archived (Service)','Project is a template (Service)','Task is a template (Service)'):
    m=q([F(n)]); gone=[r for i,r in al.items() if i not in m]; print(n,len(m),'left out',len(gone)); 
    for r in gone:
        if str(r.get(c(n)))!='1': print('   shown 0 but left out:',r.get(c('Task Name')),rel(r.get(c('Stage'))),r.get(c('Change')),r['ctime'],rel(r.get(c('Project'))))
