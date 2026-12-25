import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Unbuild Orders','MRP-B10','mrp2')
LOC='6ac322810e590eb436fe2d65'
if not [c for c in w.controls if c['controlName']=='Usual Place (Service)']:
    src=copy.deepcopy(w.c('Product\'s unit'))
    f={k:src[k] for k in ('type','size','fieldPermission','enumDefault','enumDefault2','attribute','userPermission','noticeItem') if k in src}
    f.update(controlName='Usual Place (Service)',dataSource=LOC,row=8,col=0,size=6,sectionId='',showControls=[],
             advancedSetting={k:v for k,v in src['advancedSetting'].items() if k not in('defsource','dynamicsrc','defaulttype','filters')})
    w.add([f],'the stock of the first warehouse, for an unbuild order without a manufacturing order'); w.load()
c=w.c('Usual Place (Service)'); print(c['controlId'],c['type'],c['fieldPermission'],c.get('enumDefault'))
r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':ws_id('Scrap')}); q0=[q for q in r.get('data',r)['queries'] if q['id']=='6b2bc73e4c38d63d3e819d35'][0]
if not (c['advancedSetting'].get('dynamicsrc') or ''):
    q={k:copy.deepcopy(v) for k,v in q0.items() if k not in('id','templates','sourceName','appName')}
    q.update(id='',worksheetId=w.id,controlId=c['controlId'],controlType=29,configs=[],queryCount=1)
    r=s.api_call('Worksheet','SaveQuery',q); r=r.get('data',r); print('query',r.get('id'))
    change_log(kind='query',id=r['id'],finding='MRP-B10',lane='mrp2',what='first active internal location called Stock')
    w.change({'Usual Place (Service)':{'advancedSetting':{'defsource':'','defaulttype':'2','dynamicsrc':json.dumps({'id':r['id'],'sourceId':LOC})}}},'takes the first warehouse stock by itself')
print(w.c('Usual Place (Service)')['advancedSetting'])
