from fixlib import *
L=Sheet('POS Order Lines','POS-B14','pos'); O=Sheet('Order Lines'); x=O.c('6ab48418e54d2a34faaaba81'); prod=L.c('Product')['controlId']; NAME='Product Template (Service)'
src=lambda rc,cid:json.dumps([{"rcid":rc,"cid":cid,"staticValue":"","isAsync":False,"type":0}])
if not any(c['controlName']==NAME for c in L.controls):
    L.add([{'controlName':NAME,'type':29,'dataSource':x['dataSource'],'enumDefault':1,'fieldPermission':'011','showControls':[],'size':6,'required':False,'alias':'','advancedSetting':{'showtype':'3','bidirectional':'0','allowlink':'0','searchrange':'1','defsource':src(prod,'6aa90c7d4a22ad87b728e9f0')}}],'the product of the variant, hidden, so that its tax can be filled in')
h=L.c(NAME); print({k:h.get(k) for k in('controlId','fieldPermission','enumDefault','row','sourceControlId')},h['advancedSetting'].get('defsource'))
L.change({'Unit Price':{'advancedSetting':{'defsource':src(prod,'6aa90c9f4a22ad87b728e9fc')}},'Tax':{'advancedSetting':{'defsource':src(h['controlId'],'6aad156dbd43f55762c758c2')}}},'choosing the product fills its sales price and its sales tax')
