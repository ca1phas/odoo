"""E2E-NEW-B24, second part: a tax typed on a new order line stays (as on a purchase line), a typed price of 0.00 stays.   try | save pub | repair [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
W='6abd2862acc2cad9b0e71c1e'; PRICE='6abd287dacc2cad9b0e727c3'; SWAP='6ac346cb5fa8a0f296561b7d'
E1=[("  var fresh = !invoiced && (force || text(input.price) === '' || (computedText === '' && price === 0)\n",
     "  // A price of 0.00 is a typed price (27 Dec 2026): a line that is to be priced comes with an empty one. It is noted with a computed price of -1, as a line under warranty is\n  var fresh = !invoiced && (force || text(input.price) === ''\n"),
    ("(computedText === '' ? '' : computed.toFixed(6));","(computedText !== '' ? computed.toFixed(6) : price === 0 ? '-1' : '');")]
TAIL="""
// ── typed by hand ── (as on a purchase line, purchasetaxes.py; 27 Dec 2026)
// Odoo works in the open form, so taxes typed after the product stay. Here the swap follows the save. A line that was not swapped before, or only
// while its order had no position, and whose taxes are other ones than its product's, was typed by hand: its taxes stay, and it is noted as swapped.
var all = list(input.prod_ids).map(str), act = list(input.prod_active);
var own = all.filter(function (x, i) { return x && (!act.length || yes(act[i])); }); all = all.filter(function (x) { return x; });
var alike = function (a) { return a.length === nowIds.length && a.every(function (x) { return nowIds.indexOf(x) >= 0; }); };
var first = stamp === '' || stamp === str(input.vkey) + '|';
if (out.swap === '1' && first && nowIds.length > 0 && !alike(own) && !alike(all)) out = {swap: '1', ids: nowIds.join(','), rate: String(num(input.now_rate)), key: want, changed: '0'};
output = out;
"""
def price(src):
    for a,b in E1:
        if src.count(a)!=1: raise Stop(f'{src.count(a)} times: {a[:70]!r}')
        src=src.replace(a,b)
    return src
def swap(src):
    if 'typed by hand ──' in src: raise Stop('has it already')
    i=src.rstrip().rfind('output = out;'); assert src.rstrip().endswith('output = out;')
    return src[:i].rstrip()+'\n'+TAIL
if 'try' in sys.argv:
    f=Flow.__new__(Flow); f.wid=W; f._read(); H=f'{UAT}/fixes/work/'
    open(H+'salesr_b24_old.js','w').write(f.code(PRICE)); open(H+'salesr_b24_new.js','w').write(price(f.code(PRICE))); open(H+'salesr_tax_old.js','w').write(f.code(SWAP)); open(H+'salesr_tax_new.js','w').write(swap(f.code(SWAP)))
if 'save' in sys.argv:
    f=Flow(W,'E2E-NEW-B24','salesr'); p,t=price(f.code(PRICE)),swap(f.code(SWAP))
    f.set(PRICE,lambda d:d.update(code=p)); f.set(SWAP,lambda d:d.update(code=t)); f._read(); print('outputs kept:', [len(f.det[x].get('code') or '')>1000 for x in (PRICE,SWAP)])
    if 'pub' in sys.argv: f.publish(['Work out the price','Swap the taxes'],'A tax typed on a new order line stays, as on a purchase line; a typed price of 0.00 stays')
    else: f.drop()
if 'repair' in sys.argv:
    for wid,steps in (('6b2aee67e4b29d3f7deb654b',['6b2aee71ffa867db91ceee43','6b2aee6ff628c04aa310e6a9']),('6b2aee9ef628c04aa310fe1a',['6b2aeea9f628c04aa310ff3f','6b2aeea7e4b29d3f7deb93bb'])):
        f=Flow(wid,'E2E-NEW-B24','salesr'); names=[]
        for n in steps:
            def ch(d):
                l=[x for x in d['fields'] if x['fieldId']=='6ab0ca1be43d174ab3753657']; print('   was',[ (x.get('fieldValue'),x.get('nodeId')) for x in l])
                if len(l)!=1 or str(l[0].get('fieldValue'))!='0' or l[0].get('nodeId'): raise Stop('not a fixed 0')
                l[0]['fieldValue']=''
            f.set(n,ch); names.append(f.nodes[n]['name'])
        if 'pub' in sys.argv: f.publish(names,'The new line comes without a price, as other lines the app makes, and the price list fills it (it came with 0.00, which now counts as a typed price)')
        else: f.drop()
