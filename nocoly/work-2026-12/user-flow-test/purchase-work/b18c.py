from fixlib import *
P=Sheet('Purchase Orders','PURCHASE-B18','purchase'); L=Sheet('Purchase Order Lines')
def cond(cid,dt,ft,values=(),value=''): return {"controlId":cid,"dataType":dt,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":value,"values":list(values),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
q=L.c('Quantity')['controlId']; r=L.c('Received Qty')['controlId']; t=L.c('Product Type')['controlId']; o=L.c('Quantity On Time')['controlId']
flt=json.dumps([cond(r,6,13,['0'],'0'),cond(t,11,51,['10ef80e0-9f19-4bca-b61d-6bdaee85f238','7be25a99-cd29-4d30-a0bd-7fe88692267c'])],separators=(',',':'))
base={k:v for k,v in P.c('Number of lines').items() if k in('type','attribute','hint','default','unit','enumDefault2','defaultMen','dataSource','showControls','noticeItem','userPermission','options','required','half','relationControls','viewId','unique','coverCid','strDefault','row','col','size','fieldPermission')}
def fld(n,src,alias): return {**base,'controlName':n,'enumDefault':5,'sourceControlId':src,'sourceControlType':6,'dot':2,'desc':'','alias':alias,'fieldPermission':'011','advancedSetting':{'roundtype':'2','sorttype':'zh','filters':flt}}
new=P.add([fld('Received Lines Ordered (Service)',q,'on_time_ordered'),fld('Received on Time (Service)',o,'on_time_received')],'sums for the on-time rate of the vendor')
json.dump(new,open('purchase-work/b18.po.json','w'))
P.load()
for n in new: c=P.c(n); print({k:c[k] for k in('type','enumDefault','dataSource','sourceControlId','dot','fieldPermission','row')},c['advancedSetting'])
