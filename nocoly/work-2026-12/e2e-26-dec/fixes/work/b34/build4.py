"""E2E-NEW-B34, step 4: lines that are priced and taxed already for the order's new price list or fiscal position are not priced again.   build4.py list | price | position [publish]"""
import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from build1 import *; from build1 import _fn, _wf
what=sys.argv[1]; PRICED='6b308c03bb0a1fd6d9c7a415'; TOKEN='6ac340aa6f62fbbb4fe6e9c2'; LIST_ID='6abd2247896787ba362fe6f2'; POS_ID='6ac33b530e590eb436fe31f3'
def finish(f,names,what_):
    f._read(); d=f.diff(quiet=True); print('differs',json.dumps({k:v[:6] for k,v in d.items()},ensure_ascii=False)[:1500]); ok,t=f.check(); print('valid',ok,'' if ok else t[:700])
    if ok and 'publish' in sys.argv: return f.publish(names,what_)
    f.drop()
def only_new(f,step,extra_field,label,val):
    """the lines of the order whose <field> does not say <val> already: empty, or something else"""
    n=f.id(step); nm=f.nodes[n]['name']
    def ch(d):
        base=d['filters'][0]['conditions']; assert len(base)==1
        e=cond(n,nm,MANY,'412',extra_field,label,2,'8'); x=cond(n,nm,MANY,'412',extra_field,label,2,'2',[val])
        d['filters']=[{'spliceType':1,'conditions':[copy.deepcopy(base[0])+[e],copy.deepcopy(base[0])+[x]]}]
    f.set(n,ch)
if what=='list':
    f=Flow('6abd2901acc2cad9b0e7344a',ID,LANE)
    try:
        g=f.id('Get the pricelist'); only_new(f,'Re-price its lines',PRICED,'Priced list (Service)',ref(g,'Get the pricelist',SEARCH,'406',LIST_ID,'Pricelist ID'))
        v=finish(f,['Re-price its lines'],'only lines that are not priced with that price list already are priced again'); v and save(list_version=v)
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise
if what=='price':
    f=Flow('6abd2862acc2cad9b0e71c1e',ID,LANE)
    try:
        C='Swap the taxes'; src=f.code(f.id('6ac346cb5fa8a0f296561b7d')); old='\noutput = out;'; assert src.count(old)==1 and src.rstrip().endswith('output = out;')
        new=src.replace(old,"\n// The position the taxes stand for now, for the line's Position token: the order's position asks only the lines that say another one (28 Dec 2026).\nout.position = fpid || 'none';\noutput = out;")
        n='6ac346cb5fa8a0f296561b7d'; f.set(n,lambda d:d.update(code=new)); f.results(n,{'fpid':'["1"]','stamp':'','vkey':'fc3f68d0-b7ce-482c-a350-10258ff27bb2','now_ids':'["a"]','now_rate':'10','prod_ids':'["a"]','prod_n':'["0"]','prod_amt':'["10"]','prod_kind':'["Percentage"]','prod_active':'["1"]'})
        def ch(d):
            k=copy.deepcopy(next(x for x in d['fields'] if x.get('fieldValueId')=='key')); k.update(fieldId=TOKEN,fieldValueId='position',fieldValueName='position',alias=None,desc=''); d['fields']=d['fields']+[k]
        f.set('Write the taxes',ch)
        v=finish(f,['Swap the taxes','Write the taxes'],'a line notes for which fiscal position its taxes stand'); v and save(price_version=v)
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise
if what=='position':
    f=Flow('6ac34a685fa8a0f296565802',ID,LANE)
    try:
        g=f.id('The new position'); only_new(f,"6b250ffbf628c04aa3c98400",TOKEN,'Position token',ref(g,'The new position',SEARCH,'406',POS_ID,'ID')); only_new(f,"6b25100ce4b29d3f7d956c9f",TOKEN,'Position token',{'value':'none'})
        v=finish(f,["Swap its lines' taxes"],'only lines whose taxes do not stand for that position already are swapped'); v and save(position_version=v)
    except BaseException as e: print(repr(e)[:900]); f.drop(); raise
