import sys,uuid; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Unbuild Orders','MRP-B10','mrp2'); I=lambda n:w.c(n)['controlId']
MO=I('Manufacturing Order')
leaf=lambda cid,ft:{"controlId":cid,"dataType":29,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":3,"value":None,"values":[],"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":None}
def filt(*ls): return [{"valueType":"1","dataSource":None,"spliceType":"1","filterItems":[{"controlId":None,"dataType":1,"spliceType":2,"filterType":0,"dateRange":0,"dateRangeType":0,"value":None,"values":None,"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":None,"advancedSetting":None,"isGroup":True,"groupFilters":list(ls),"emptyRule":None}],"advancedSetting":None}]
def act(*prs): return [{"actionType":"5","dataSource":None,"message":None,"actionItems":[{"controlId":t,"childControlIds":None,"type":"","value":json.dumps([{"rcid":"","cid":f,"staticValue":"","isAsync":False,"type":0}]),"isAll":False} for t,f in prs],"advancedSetting":None,"isAll":False}]
prod=leaf(I('Product'),8)
E=lambda name,fl,ac:{"eventId":str(uuid.uuid4()),"eventType":"1","eventActions":[{"eventName":name,"filters":fl,"actions":ac}]}
unit=E("Unit of the product, without a manufacturing order",filt(leaf(MO,7),prod),act((I('Unit'),I("Product's unit"))))
pl=[E("Stock of the warehouse as "+n,filt(leaf(MO,7),prod,leaf(I(f),7)),act((I(f),I('Usual Place (Service)')))) for n,f in(('source','Source Location'),('destination','Destination Location'))]
w.change({'Product':{'advancedSetting':{'custom_event':json.dumps(pl)}},"Product's unit":{'advancedSetting':{'custom_event':json.dumps([unit])}}},'fills unit and locations when there is no manufacturing order')
