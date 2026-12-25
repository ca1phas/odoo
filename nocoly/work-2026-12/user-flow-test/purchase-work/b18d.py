from fixlib import *
C=Sheet('Contacts','PURCHASE-B18','purchase'); P=Sheet('Purchase Orders','PURCHASE-B18','purchase'); po=json.load(open('purchase-work/b18.po.json'))
keys=('type','attribute','hint','default','unit','enumDefault','enumDefault2','defaultMen','dataSource','showControls','noticeItem','userPermission','options','required','half','relationControls','viewId','unique','coverCid','strDefault','row','col','size','fieldPermission','dot','sourceControlType')
def cond(cid,dt,ft,values=(),value='',**k): return {"controlId":cid,"dataType":dt,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":value,"values":list(values),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0,**k}
flt=json.dumps([cond(P.c('Status')['controlId'],11,51,['0a9b5b45-1744-4211-b0e2-084338acd1d6']),cond(P.c('Confirmation Date')['controlId'],16,33,(), '365',dateRange=101,dateRangeType=3)],separators=(',',':'))
t={k:v for k,v in C.c('Purchase Order Count, own').items() if k in keys}
def fld(n,src,al): return {**t,'controlName':n,'enumDefault':5,'sourceControlId':src,'sourceControlType':37,'dot':2,'desc':'','alias':al,'fieldPermission':'011','advancedSetting':{'roundtype':'2','sorttype':'zh','filters':flt}}
new=C.add([fld('Received Lines Ordered (Service)',po['Received Lines Ordered (Service)'],'on_time_ordered'),fld('Received on Time (Service)',po['Received on Time (Service)'],'on_time_received')],'sums of the vendor\'s orders of the last 365 days')
a,b=new['Received Lines Ordered (Service)'],new['Received on Time (Service)']
f={k:v for k,v in Sheet('Purchase Orders').c('Exchange rate missing').items() if k in keys}
expr=f'IF(ISBLANK(${a}$),"No data yet",IF(${a}$>0,CONCAT(ROUND(IF(ISBLANK(${b}$),0,${b}$)*100/${a}$,0),"%"),"No data yet"))'
C.load(); st=[(c['controlName'],c['advancedSetting']) for c in C.controls if c['type']==53][:1]; print(st)
n2=C.add([{**f,'controlName':'On-time Rate','dataSource':json.dumps({'type':'mdfunction','expression':expr,'status':1}),'alias':'on_time_rate','fieldPermission':'101','size':4,'desc':'The share of the goods that this vendor delivered on the expected day or earlier, over the orders of the last 365 days.','advancedSetting':P.c('Exchange rate missing')['advancedSetting']}],'the rate')
json.dump({**new,**n2},open('purchase-work/b18.co.json','w'))
C.change({'Purchase Order Count':{'size':4,'col':0},'On-time Rate':{'row':7,'col':1,'size':4},'Vendor Bill Count':{'size':4,'col':2}},'the rate stands beside the counts')
