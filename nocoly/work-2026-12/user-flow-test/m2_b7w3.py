from m2_g3a import *
from fixlib import _fn,_wf
from r5_new import cond,ref
import r5_new
I=load(); B=I['B']; FL=I['M7']['By-products Listed (Service)']; L=('MRP-B7','mrp2'); BP='6b29ff15ee32e0febcefafeb'; BILL='6b29ff17bb0a1fd6d9c15f32'; MO=B['Manufacturing Order']
CODE_='''// Whose by-products count: those listed on the order, or, for an order confirmed before the list was kept, those of its bill.
// A search on nothing stops the run: no by-product belongs to the id given instead. ES5 only.
function id(v) { var m = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i.exec(String(v || '')); return m ? m[0] : ''; }
var none = '00000000-0000-4000-8000-000000000000', listed = ['1', '1.0', 'true'].indexOf(String(input.listed || '').toLowerCase()) >= 0;
output = {bill: listed ? none : id(input.bill) || none, order: listed ? id(input.order) || none : none};
'''
def two(n,typ,act,code):
    b=[cond(n,typ,BILL,'Bill of Materials',29,'33',[ref(code,14,'bill','bill','102')],act,1)]; o=[cond(n,typ,MO,'Manufacturing Order',29,'33',[ref(code,14,'order','order','102')],act,1)]
    return [{'spliceType':1,'conditions':[b]},{'spliceType':2,'conditions':[o]}]
which=sys.argv[1]
if which=='close':
    f=Flow('6b2a01e4becccd95cf15e1dd',*L)
    try:
        st=f.id('Trigger by worksheet'); bl=f.id('Its bill of materials')
        c=f.add([r['id'] for r in f.rows if r['type']==PATH and r['name']=='Yes'][1],CODE,'Whose by-products count?',action='102')
        f.set(c,{'actionId':'102','maxRetries':1,'code':CODE_,'inputDatas':[{'name':'listed','value':f'${st}-{FL}$'},{'name':'bill','value':f'${bl}-rowid$'},{'name':'order','value':f'${st}-rowid$'}]})
        print(f.results(c,{'listed':'1','bill':'11111111-1111-4111-8111-111111111111','order':'22222222-2222-4222-8222-222222222222'}))
        x=f.id('One of its by-products'); y=f.id("The bill's by-products")
        def ch(n,ty,act):
            def g(d): d['filters']=two(n,ty,act,c); d['conditions']=[]
            return g
        f.set(x,ch(x,SEARCH,'406')); f.set(y,ch(y,MANY,'400'))
        f.show(); f.diff(); f.publish(['Whose by-products count?','One of its by-products',"The bill's by-products"],"by-products are taken from the order's own list")
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
if which=='sub':
    g=Flow('6b2a01f9becccd95cf1610e8',*L)
    try:
        def ch(d):
            a="var d = Math.round((num(input.qty) * num(input.share) + 1e-9) * 10000) / 10000;"; assert a in d['code']
            d['code']=d['code'].replace(a,"// typed: how many really came out, typed on the order; it counts instead of the share, also when it is 0\nvar typed = String(input.typed === undefined || input.typed === null ? '' : input.typed).trim();\nvar d = Math.round(((typed !== '' ? num(typed) : num(input.qty) * num(input.share)) + 1e-9) * 10000) / 10000;")
            d['inputDatas']=d['inputDatas']+[{'name':'typed','value':f"${g.id('Subprocess')}-{B['Quantity Produced']}$"}]
        g.set('Its part of the quantity',ch); g.diff(); g.publish(['Its part of the quantity'],'the quantity typed on the order counts')
    except BaseException as e: print('ERR',repr(e)); g.drop(); raise
