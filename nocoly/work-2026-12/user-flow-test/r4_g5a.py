from fixlib import *
L=Sheet('Leads','CRM-G5','crm'); C=Sheet('Contacts')
CT=L.c('Contact')['controlId']; SEC=L.c('Extra Info')['controlId']
have={c['controlName'] for c in L.controls}
P=[('Job Position',23,0,'What the person does at the company.'),('Website',23,1,'The website of the company.'),('Address',24,0,''),('Street',25,0,'Street and number.'),('Street 2',25,1,'Building, unit or floor.'),('Country',26,0,'The country of the prospect.'),('State',26,1,'The state or region. Only those of the country are offered.'),('City',27,0,'The city or town.'),('ZIP',27,1,'The postcode.')]
F=[]
for n,row,col,desc in P:
    if n in have: print('there',n); continue
    c=copy.deepcopy(C.c(n) if n!='Address' else next(x for x in C.controls if x['controlName']=='Address' and x['type']==22))
    src=c['controlId']
    d={k:c[k] for k in ('controlName','type','hint','enumDefault','enumDefault2','dataSource','showControls','strDefault','size') if c.get(k) not in (None,)}
    d.update(alias=c.get('alias') if n!='Address' else '',fieldPermission='111',required=False,desc=desc,row=row,col=col,sectionId=SEC)
    a={k:v for k,v in (c.get('advancedSetting') or {}).items() if k not in('filters','defsource')}
    if n!='Address': a['defsource']=json.dumps([{'cid':src,'rcid':CT,'staticValue':'','isAsync':False}])
    a['bidirectional']='0' if c['type']==29 else a.get('bidirectional','')
    d['advancedSetting']={k:v for k,v in a.items() if v!=''}
    F.append(d)
if F: print(L.add(F,'address, job position and website of the prospect'))
L.load()
st=[x for x in L.controls if x['controlName']=='State'][0]; co=[x for x in L.controls if x['controlName']=='Country'][0]
flt=json.loads(C.c('State')['advancedSetting']['filters']); flt[0]['dynamicSource'][0]['cid']=co['controlId']
pl={n:(r,c) for n,r,c,_ in P}
ch={}
for n in pl:
    def f(c,n=n):
        c['row'],c['col']=pl[n]; c['sectionId']=SEC; c['size']=12 if n=='Address' else 6
        if n=='State': c['advancedSetting']={**c['advancedSetting'],'filters':json.dumps(flt)}
    ch[n]=f
L.change(ch,'place of the new fields, State only of the chosen country')
for n in pl:
    c=L.c(n); print(n,c['controlId'],c['alias'],c['row'],c['col'],c['size'],c['sectionId'][-4:],c.get('dataSource'),(c['advancedSetting'].get('defsource') or '')[:70],len(c['advancedSetting'].get('filters') or ''))
