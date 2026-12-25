import sys; sys.path.insert(0,'.')
from fixlib import *
fx=lambda e: json.dumps({"type":"mdfunction","expression":e,"status":1})
T='6ab39292bd43f5576224145d'
o=Sheet('Orders','SALES-B4','sales')
tpl=copy.deepcopy(next(c for c in o.controls if c['type']==6 and c.get('fieldPermission')=='011'))
H=[c for c in o.controls if c['controlName']=='Lines from the template (Service)']
if H: hid=H[0]['controlId']
else:
    f={k:v for k,v in tpl.items() if k in('type','dot','unit','size','enumDefault','enumDefault2','required','unique','attribute')}
    f.update(controlName='Lines from the template (Service)',alias='x_sales__lines_from_the_template',fieldPermission='011',controlPermissions=tpl.get('controlPermissions','111'),dot=0,unit='',required=False,unique=False,attribute=0,size=6,row=9999,col=0,desc='',hint='',advancedSetting={'defaulttype':'1','defaultfunc':fx(f'IF(${T}$==1,-999999,"")'),'defsource':'','dynamicsrc':'','sorttype':'zh'})
    hid=o.add([f],'hidden number: filled only while Create from Template is ticked on the open form')['Lines from the template (Service)']
print(hid)
x=o.c(T); 
if x['advancedSetting'].get('defaulttype')!='1':
    o.change({'Create from Template':{'advancedSetting':{'defaulttype':'1','defaultfunc':fx('0'),'defsource':'','dynamicsrc':''}}},'its start value off is worked out, so Recreate starts with it off')
QID='6ab3929d7d58b0f4498fe5a0'
def live():
    r=s.api_call('Worksheet','GetQueryBySheetId',{'worksheetId':o.id}); r=r.get('data',r); return next(q for q in r['queries'] if q['id']==QID)
q=live()
if len(q['items'])==1:
    json.dump(q,open('fixes/backup/orders-query-before-B4.json','w'),ensure_ascii=False); lock(QID,'SALES-B4','sales')
    try:
        i=copy.deepcopy(q['items'][0]); i.update(controlId='6ab0c740e43d174ab37535b7',dataType=6,filterType=14,dynamicSource=[{"rcid":"","cid":hid,"staticValue":"","isAsync":False,"type":0}])
        q['items'].append(i); s.api_call('Worksheet','SaveQuery',q); a=live(); print(json.dumps(a['items'])[:1500],len(a['configs']))
        change_log(kind='query',id=QID,name='Order Lines from Quotation Template',finding='SALES-B4',lane='sales',what='runs only while Create from Template is ticked on the open form',before='fixes/backup/orders-query-before-B4.json')
    finally: unlock(QID)
