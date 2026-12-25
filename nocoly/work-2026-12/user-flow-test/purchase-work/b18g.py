from fixlib import *
C=Sheet('Contacts','PURCHASE-B18','purchase'); P=Sheet('Purchase Orders','PURCHASE-B18','purchase'); L=Sheet('Purchase Order Lines','PURCHASE-B18','purchase')
co=json.load(open('purchase-work/b18.co.json')); rate=co['On-time Rate']
keys=('type','attribute','hint','default','unit','enumDefault','enumDefault2','defaultMen','dataSource','sourceControlId','showControls','noticeItem','userPermission','options','required','half','relationControls','viewId','unique','coverCid','strDefault','row','col','size','fieldPermission','dot','sourceControlType','sectionId','advancedSetting')
C.change({'On-time Rate':{'desc':'The share of the goods on this vendor\'s orders that came on the expected day or earlier. Orders of which nothing has come yet do not count.'}},'description')
def cond(c,ft,values=(),value=''): return {"controlId":c['controlId'],"dataType":c['type'],"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":value,"values":list(values),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":{},"isGroup":False,"groupFilters":[],"emptyRule":0}
grp=lambda l:[{**cond({'controlId':'','type':1},0),"spliceType":2,"isGroup":True,"groupFilters":l}]
item=lambda t,i:[{"type":t,"isAll":False,"controls":[{"isCustom":False,"controlId":i,"childControlIds":[],"permission":[],"type":"","value":""}],"message":""}]
C.save_rule({'name':'On-time Rate only when goods have come','type':0,'checkType':0,'hintType':0,'filters':grp([cond(C.c('On-time Rate'),2,['No data yet'],'No data yet')]),'ruleItems':item(2,rate)},'the rate is hidden without data')
# request: the vendor's rate under the vendor
t={k:v for k,v in P.c("Vendor's Tax ID").items() if k in keys}
n=P.add([{**t,'controlName':'On-Time Delivery','sourceControlId':rate,'sourceControlType':53,'alias':'on_time_rate','fieldPermission':'101','size':6,'desc':'How much of this vendor\'s goods came on the expected day or earlier. Open the vendor to see the deliveries.'}],'the vendor\'s rate on the request')
nid=n['On-Time Delivery']
P.change({'On-Time Delivery':{'row':4,'col':1,'size':6}},'under the vendor')
st=[o['key'] for o in P.c('Status')['options'] if o['value'] in('RFQ','RFQ Sent','To Approve')]; print(st)
P.save_rule({'name':'On-Time Delivery on a request with a vendor','type':0,'checkType':0,'hintType':0,'filters':grp([cond(P.c('Vendor'),8),cond(P.c('Status'),2,st)]),'ruleItems':item(1,nid)},'shown until the order is confirmed')
