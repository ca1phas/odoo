import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
f=Flow('6abd2862acc2cad9b0e71c1e','SALES-B2','sales')
import re
def ch(d):
  n=[l for l in d['code'].split('\n') if l.startswith('  if (!out.token) out.token = pl;')]; assert len(n)==1
  d['code']=d['code'].replace(n[0]+'\n','')
try:
  f.set('Work out the price',ch); print(f.publish(['Work out the price'],'the mark of the first price list is taken out again: the combo workflow compares that field'))
except BaseException as e:
  print('ERR',repr(e)); f.drop()
