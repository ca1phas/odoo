import sys; sys.path.insert(0,'.')
from fixlib import *
w=Sheet('Journals','POS-B1','pos')
c=w.c('Loss Account'); a=json.loads(c['advancedSetting']['filters'])
OE='104203cc-4a0b-4efa-b5d4-ff87042d35e1'
assert a[1]['values']==['ad1c3081-d55e-4212-9637-9747cdd8ee59'],a[1]['values']
a[1]['values'].append(OE)
w.change({'Loss Account':{'advancedSetting':{'filters':json.dumps(a,separators=(',',':'),ensure_ascii=False)}}},'Loss Account also offers accounts of type Other Expenses')
w.load(); print(json.loads(w.c('Loss Account')['advancedSetting']['filters'])[1]['values'],w.version)
