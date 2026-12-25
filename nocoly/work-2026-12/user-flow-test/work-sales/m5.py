import sys; sys.path.insert(0,'.')
from fixlib import *
import json as J
w=Sheet('Contacts','MASTER-B5','sales'); K='6aa8a452f363582dd37a50dc'
def it(cid,t,ft,vals=()): return {"controlId":cid,"dataType":t,"spliceType":1,"filterType":ft,"dateRange":0,"dateRangeType":0,"value":(vals[0] if vals else ""),"values":list(vals),"minValue":None,"maxValue":None,"isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":0}
F=[it('6aa8a452f363582dd37a50db',29,7),it(K,29,7),it('6aa8a452f363582dd37a50f1',36,2,("1",)),it('6aa8a3b34a22ad87b728c4ff',2,8)]
def ch(c): c['advancedSetting']['filters']=J.dumps(F,separators=(',',':'))
print(w.change({K:ch},'Relate existing Record offers only active contacts with a name that are in no company and have no contacts of their own'))
w=Sheet('Contacts','MASTER-B5','sales'); print(w.c(K)['advancedSetting'].get('filters')[:300]); print(len(w.c('Company')['advancedSetting']['filters']))
