import sys
from lib import *
from lib import _fn
f=Flow('6b2b35e7e4b29d3f7d1587d0','WMSB-B7','wmsb')
try:
    c=f.code('Who can use the goods?')
    i=c.index('// a transfer that is being reserved at this very moment'); j=c.index('// 23 Dec 2026: one list, in the order'); print(c[i:j]); print('uses of busy after:',c[j:].count('busy'))
    new=c[:i]+'// 25 Dec 2026: no pause here any more: every reservation of a transfer waits until it is its turn (Inventory Sub - one reservation of a transfer at a time)\n'+c[j:].replace("+(busy?'|waited':'')",'')
    assert 'busy' not in new and new.count('setTimeout')==0
    f.set('Who can use the goods?',lambda d:d.update(code=new))
    f.diff()
    if 'publish' in sys.argv: f.publish(['Who can use the goods?'],'No pause of 7 seconds any more before the second look for stock: every reservation of a transfer waits for its turn')
    else: f.drop()
except Exception as e:
    print('ERROR',e); f.drop(); raise
