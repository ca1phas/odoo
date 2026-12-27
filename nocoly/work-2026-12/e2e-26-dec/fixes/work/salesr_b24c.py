"""E2E-NEW-B24, third part: a price of 0.00 typed on a new invoice line stays.   try | pub"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
WF=[('6aab44254f2a99acac0f026f','6ac45b47acc2cad9b0292e81'),('6b2bca73becccd95cf851c49','6b2bca87ffa867db9151c0f3')]
A="    if (!kept && (!price || (price === listPrice && (typed || !foreign)))) out = target;       // untouched: 0, or the form's Sales Price\n"
B="""    // 0.00 on a line of the form is typed, when the product has a Sales Price: the form would have filled that in (27 Dec 2026)
    var free = typed && !price && str(input.price) !== '' && listPrice !== 0;
    if (!kept && !free && (!price || (price === listPrice && (typed || !foreign)))) out = target;       // untouched: 0, or the form's Sales Price
"""
for wid,nid in WF:
    if 'pub' in sys.argv: f=Flow(wid,'E2E-NEW-B24','salesr')
    else: f=Flow.__new__(Flow); f.wid=wid; f._read()
    src=f.code(nid); n=src.count(A); print(wid,f.nodes[nid]['name'],'found',n,'inputs',[i['name'] for i in f.det[nid]['inputDatas'] if i['name'] in('price','stamp','list','event')])
    if n!=1:
        if 'pub' in sys.argv: f.drop()
        continue
    new=src.replace(A,B); open(f'{UAT}/fixes/work/salesr_inv_{wid[-4:]}_old.js','w').write(src); open(f'{UAT}/fixes/work/salesr_inv_{wid[-4:]}_new.js','w').write(new)
    if 'pub' in sys.argv: f.set(nid,lambda d:d.update(code=new)); f.publish([f.nodes[nid]['name']],"A price of 0.00 typed on a new invoice line of a product that has a price stays")
