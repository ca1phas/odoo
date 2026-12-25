from fixlib import *
C=Sheet('Contacts','PURCHASE-B18','purchase'); L=Sheet('Purchase Order Lines','PURCHASE-B18','purchase')
def cond(c,ft,values=(),value='',dt=None,dyn=None,er=0): return {"controlId":c['controlId'],"dataType":dt or c['type'],"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":value,"values":list(values),"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[{"rcid":"","cid":dyn,"staticValue":"","isAsync":False,"type":0}] if dyn else [],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":er}
q=C.c('Requests for Quotation and Purchase Orders')
b={k:v for k,v in q.items() if k in('type','attribute','hint','default','unit','enumDefault','enumDefault2','defaultMen','dataSource','sourceControlId','noticeItem','userPermission','options','required','half','relationControls','viewId','unique','coverCid','strDefault','size','fieldPermission','dot','sectionId')}
n=lambda x:L.c(x)
f=[cond(n('Vendor'),24,dt=29,dyn='current-rowid',er=3),cond(n('Received Qty'),13,['0'],'0'),cond(n('Order Status'),51,['0a9b5b45-1744-4211-b0e2-084338acd1d6'],dt=11)]
adv={**q['advancedSetting'],'resultfilters':json.dumps(f,separators=(',',':')),'sorts':json.dumps([{"controlId":n('Expected Arrival')['controlId'],"isAsc":False}])}
from fixlib import _ws
import inspect
fld={**b,'controlName':'On-time Delivery','row':41,'col':0,'dataSource':L.id,'showControls':[n(x)['controlId'] for x in('Order Reference','Product','Quantity','Unit','Expected Arrival','Received Qty','On-Time (%)')],'desc':'The goods that came from this vendor, and how much of each line came on the expected day or earlier.','advancedSetting':adv}
print({k:v for k,v in fld.items() if k not in('advancedSetting','showControls')})
if __name__=='__main__' and 'go' in sys.argv:
    lock(C.id,'PURCHASE-B18','purchase')
    try:
        print(_ws.add_controls(s,C.id,[fld]))
        for k in range(4):
            C.load(); print(len(C.controls),[c['controlId'] for c in C.controls if c['controlName']=='On-time Delivery']); time.sleep(3)
    finally: unlock(C.id)
