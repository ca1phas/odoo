"""E2E-NEW-B24: a typed price stays when the app gives a new order its first price list.   python3 fixes/work/salesr_b24.py field | try | save | pub"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
W='6abd2862acc2cad9b0e71c1e'; CODE_STEP='6abd287dacc2cad9b0e727c3'; WRITE='6b2dff27e4b29d3f7dcfedce'; NAME='Priced list (Service)'
EDITS=[
("var out = {skip: '0', price: '', discount: '', computed: '', rule: '', token: text(input.token), key: '', combo: ''};",
 "var out = {skip: '0', price: '', discount: '', computed: '', rule: '', token: text(input.token), key: '', combo: '', list: text(input.plkey) || 'none'};"),
("var forced = out.token !== '' && out.token !== text(input.priced);\n",
 """var forced = out.token !== '' && out.token !== text(input.priced);
// A person who chooses another price list asks for new prices, for typed ones too (Odoo's Update Prices). The first price list of a new order is no such
// choice: the app gives it some seconds after saving when the customer has none of their own, and a typed price or discount stays (27 Dec 2026). `list_last`:
// the list the line was last priced with, by its number, 'none' without one; empty on a line priced before that day.
var listLast = text(input.list_last), given = forced && (text(input.pkey) === '' || listLast === 'none' || (listLast !== '' && listLast === out.list));
"""),
("  var force = forced;\n", "  var force = forced && !given;\n"),
("    : forced ? discNow !== 0 && text(input.priced) === '' && noRule\n",
 "    : given && listLast === 'none' ? discNow !== 0\n    : given && text(input.pkey) === out.key ? true\n    : force ? discNow !== 0 && text(input.priced) === '' && noRule\n"),
]
def newcode(src):
    for a,b in EDITS:
        if src.count(a)!=1: raise Stop(f'{src.count(a)} times: {a[:70]!r}')
        src=src.replace(a,b)
    return src
if 'field' in sys.argv:
    w=Sheet('Order Lines','E2E-NEW-B24','salesr'); have=[c for c in w.controls if c['controlName']==NAME]; print('there',[c['controlId'] for c in have])
    if not have:
        m=w.c('Discount seen (Service)'); f={k:copy.deepcopy(m[k]) for k in ('type','strDefault','fieldPermission','advancedSetting','size','enumDefault') if k in m}
        f.update(controlName=NAME,alias='x_sales__priced_list',row=9999,col=0,hint='',desc='')
        print(w.add([f],'Hidden note on an order line: the price list it was last priced with'))
if 'try' in sys.argv:
    import tempfile
    f=Flow.__new__(Flow); f.wid=W; f._read(); src=newcode(f.code(CODE_STEP)); open(f'{UAT}/fixes/work/salesr_b24_new.js','w').write(src); print(len(src.split('\n')),'lines written')
if 'save' in sys.argv:
    LF='6b308c03bb0a1fd6d9c7a415'; f=Flow(W,'E2E-NEW-B24','salesr'); src=newcode(f.code(CODE_STEP))
    def ch(d):
        d['code']=src; d['inputDatas']=[x for x in d['inputDatas'] if x['name']!='list_last']+[{**copy.deepcopy(next(x for x in d['inputDatas'] if x['name']=='disc_last')),'name':'list_last','value':f'$6abd2862acc2cad9b0e71c1f-{LF}$'}]
    f.set(CODE_STEP,ch); f.results(CODE_STEP,{'qty':'1','lf':'1','pf':'1','dname':'Chair','pname':'Chair','list':'100','plist':'100','price':'200','dtype':'Product','disc_now':'0'})
    def wr(d):
        m=copy.deepcopy(next(x for x in d['fields'] if x['fieldId']=='6b2e11fc3c113f1770642e5e')); m.update(fieldId=LF,fieldValueId='list',fieldValue=f'${CODE_STEP}-list$',alias='x_sales__priced_list'); d['fields']=[x for x in d['fields'] if x['fieldId']!=LF]+[m]
    f.set(WRITE,wr); f.diff()
    if 'pub' in sys.argv: f.publish(['Work out the price','Write the price and discount'],"A price or discount typed on a new order line stays when the app gives the order its first price list some seconds after saving; only another list chosen by a person re-prices typed lines")
    else: print('not published yet')
