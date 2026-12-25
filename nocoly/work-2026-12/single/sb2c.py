import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6abd2862acc2cad9b0e71c1e','SALES-B2','sales')
old="  out.discount = (pl ? Math.round(discount * 100) / 100 : num(input.disc_now)).toFixed(2);  // no pricelist: kept\n"
new="""  // A discount typed on a line that was never priced before is kept, as a typed price is; the price list fills it when the product, unit or
  // quantity changes later, or when the prices are updated on purpose (25 Dec 2026).
  var typed = !forced && text(input.pkey) === '' && num(input.disc_now) !== 0;
  out.discount = (pl && !typed ? Math.round(discount * 100) / 100 : num(input.disc_now)).toFixed(2);  // no pricelist: kept
"""
def ch(d):
  assert d['code'].count(old)==1, d['code'].count(old)
  d['code']=d['code'].replace(old,new)
try:
  f.set('Work out the price',ch); f.diff(); print(f.publish(['Work out the price'],'a discount typed on a new line is kept'))
except BaseException as e:
  print('ERR',repr(e)); f.drop()
