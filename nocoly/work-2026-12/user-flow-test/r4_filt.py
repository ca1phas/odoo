from fixlib import *
L=Sheet('Leads')
def q(n,v,dt=53,ft=2):
    f=[{'controlId':L.c(n)['controlId'],'dataType':dt,'spliceType':1,'filterType':ft,'value':v,'values':[v] if v else [],'dynamicSource':[]}]
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':L.id,'viewId':L.id,'appId':APP,'pageSize':500,'pageIndex':1,'status':1,'searchType':1,'filterControls':f}); d=r.get('data',r); rows=d if isinstance(d,list) else d.get('data',[])
    print(n,v,ft,len(rows),[x.get('6aad111d7d58b0f449314221') for x in rows][:5])
for dt in (53,2): 
    q('Compared Contact (Service)','675db013-5a0e-4158-86bb-b243db900949',dt); q('Compared Email (Service)','NOCOLY.COM',dt); q('Compared Email (Service)','EXAMPLE.COM',dt); q('Compared Phone (Service)','+60320000002',dt); q('Compared Email (Service)','',dt,8)
