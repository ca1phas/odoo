from wms_codetest import *
w = Sheet('Stock Move Lines','MRP-B20','wms')
if not [c for c in w.controls if c['controlName']=='Lot On Hand (Service)']:
    c = copy.deepcopy(w.c('Lot Code (Service)'))
    for k in ('sourceControl','controlId'): c.pop(k,None)
    c.update(controlName='Lot On Hand (Service)', alias='x_lot_on_hand', sourceControlId='6b2d190e3c113f177063c2a2', sourceControlType=37)
    w.add([c], 'How much of the lot or serial number on the line is in stock, for the check before producing'); 
L = w.c('Lot On Hand (Service)'); print({k:L[k] for k in ('controlId','sourceControlId','sourceControlType','dataSource','fieldPermission','alias')})
f = Flow('6b200e7b7550ca82e61f3b4e','MRP-B20','wms')
try:
    G = f.id('Its finished goods, line by line'); n = f.id('Can the finished goods come in?')
    def ch(d):
        d['inputDatas'].append({'name':'onhand','value':f"${G}-{L['controlId']}$"})
        a="kinds = list(input.tracking), lots = list(input.lot)"; assert a in d['code']
        d['code']=d['code'].replace(a, "stock = list(input.onhand), "+a)
        b="""with quantity 1 on its Finished Products Transfer';
  }
"""; assert d['code'].count(b)==1
        d['code']=d['code'].replace(b, b[:-4]+"""
  } else if (serial && Number(txt(stock[i]).replace(/,/g, '')) > 0) {   // 25 Dec 2026: one number is one unit, a second one cannot be made
    words = 'serial number ' + (bare(names[i]) || bare(lots[i])) + ' is in stock already, and a serial number can be made only once';
  }
""")
    f.set(n, ch)
    code=f.code(n); i=code.index('} else if (serial && Number(counts'); print(code[i:i+620])
    ok,t=f.check(); print(ok,t[:200])
    codetest(f, n, {'tracking':'["By Unique Serial Number"]','lot':'["TUM-SN-01"]','name':'["TUM-SN-01"]','quantity':'["1"]','own':'By Unique Serial Number','wanted':'1','onhand':'["3.00"]'})
    f.publish(['Can the finished goods come in?'],'A serial number that is in stock already is refused before the components are used up')
except BaseException:
    f.drop(); raise
