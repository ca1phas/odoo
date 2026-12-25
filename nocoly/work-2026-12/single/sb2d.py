import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6abd2862acc2cad9b0e71c1e','SALES-B2','sales')
a=f.d('Work out the price')['code']
i=a.index("  // A discount typed on a line that was never priced"); j=a.index("  out.discount = (pl && !typed")
new="""  // A discount typed on a new line is kept, as a typed price is: when the line is priced for the first time, and when its order gets its first
  // price list only after that (a new order without one takes its customer's a few seconds later). The price list fills the discount again
  // when the product, unit or quantity changes, or when another price list is chosen (25 Dec 2026).
  var typed = num(input.disc_now) !== 0
    && (text(input.pkey) === '' || (forced && text(input.priced) === '' && text(input.rule_now) === ''));
  if (!out.token) out.token = pl;                       // the price list it was priced with, so that a later change of it is told apart
"""
def ch(d):
  d['code']=a[:i]+new+a[j:]
  x=copy.deepcopy([v for v in d['inputDatas'] if v['name']=='priced'][0]); x['name']='rule_now'; x['value']=x['value'].replace('6abd25325e337edf2bf15971','6abd25325e337edf2bf15972'); d['inputDatas'].append(x)
try:
  f.set('Work out the price',ch); print(f.d('Work out the price')['inputDatas'][-1]); print(f.publish(['Work out the price'],'a typed discount also outlives the price list the order gets after its first save'))
except BaseException as e:
  print('ERR',repr(e)); f.drop()
