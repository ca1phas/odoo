from fixlib import *
w=Sheet('Contacts','MASTER-B6',lane='master'); base=w.view('Contacts')
A=w.c('Active')['controlId']; vid=base['viewId']
def it(cid,dt,ft,sp,val=''):
    return dict(controlId=cid,dataType=dt,spliceType=sp,filterType=ft,dateRange=0,dateRangeType=0,value=val,values=[val] if val else [],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=False,groupFilters=[],emptyRule=0)
def grp(items): return dict(controlId='',dataType=1,spliceType=1,filterType=0,dateRange=0,dateRangeType=0,value='',values=[],minValue='',maxValue='',isAsc=False,dynamicSource=[],advancedSetting={},isGroup=True,groupFilters=items,emptyRule=0)
def cond(names):
    out=[]
    for n in names:
        c=w.c(n); t=c['type']
        out.append(it(c['controlId'],c.get('enumDefault2') if 0 else (6 if t==31 else t),13 if t==31 else 8,2,'0' if t==31 else ''))
    return [grp([it(A,36,2,1,'1')]),grp(out)]
V={'Customers':(['Sales Order Count','Invoice Count','Customer Payment Terms','Customer Payment Method','Pricelist'],['Sales Order Count','Total Invoiced']),
   'Vendors':(['Purchase Order Count','Vendor Bill Count','Vendor Payment Terms','Vendor Payment Method','Supplier Currency','Vendor Incoterm','Buyer'],['Purchase Order Count','Vendor Bill Count'])}
have={v['name'] for v in w.views()}
b=w._backup('views',w.views())
for name,(fs,cols) in V.items():
    if name in have: print('exists',name); continue
    show=list(base['showControls'])+[w.c(c)['controlId'] for c in cols]
    adv=dict(base['advancedSetting'],customShowControls=json.dumps(show))
    r=s.api_call('Worksheet','SaveWorksheetView',dict(appId=APP,worksheetId=w.id,viewId='',name=name,viewType=0,filters=cond(fs),fastFilters=base['fastFilters'],sortCid=base['sortCid'],sortType=base['sortType'],moreSort=base['moreSort'],showControls=show,displayControls=show,controls=[],customDisplay=True,advancedSetting=adv))
    d=r.get('data',r); print(name,d.get('viewId'),str(r)[:200])
for v in w.views():
    print(v['viewId'],v['name'],len(v.get('filters')or[]),len(v.get('fastFilters')or []),v.get('sortCid'),[ (len(x['groupFilters']),x['spliceType']) for x in v['filters']],v.get('showControls'),v['advancedSetting'])
change_log(kind='view',id=w.id,name='Contacts',finding='MASTER-B6',lane='master',steps=['Customers','Vendors'],what='two new views',backup=b)
