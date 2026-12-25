from fixlib import *
import collections
L=Sheet('Leads'); ids={n:L.c(n)['controlId'] for n in ('Opportunity','Email','Phone',"Contact's commercial key (Service)",'Compared Email (Service)','Compared Phone (Service)','Compared Contact (Service)')}
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':L.id,'viewId':L.id,'appId':APP,'pageSize':500,'pageIndex':1,'status':1,'searchType':1,'filterControls':[],'notGetTotal':False}); d=r.get('data',r); rows=d if isinstance(d,list) else d.get('data',[])
print(len(rows)); cn=collections.Counter()
for x in rows:
    for n,i in ids.items(): cn[n]+=bool(x.get(i))
print(cn)
for x in rows[:6]+[y for y in rows if y.get(ids['Email'])][:5]: print([str(x.get(i))[:44] for i in ids.values()])
for n in list(ids)[4:]:
    c=collections.Counter(x.get(ids[n]) for x in rows); print(n,[(k,v) for k,v in c.most_common(4)])
