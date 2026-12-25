from fixlib import *
step=sys.argv[1]
POL='Purchase Order Lines'
def dpid():
    return Sheet(POL).c('Down payment')['controlId']
if step=='field':
    w=Sheet(POL,'PURCHASE-B10','purchase')
    src=copy.deepcopy(Sheet('Order Lines').c('Down payment'))
    print({k:v for k,v in src.items() if v not in (None,'',[],{},False,0)})
    if not any(c['controlName']=='Down payment' for c in w.controls):
        n={k:src[k] for k in ('controlName','type','fieldPermission','alias','advancedSetting','size') if k in src}
        n['hint']='Ticked on a line that was made from a deposit bill.'
        w.add([n],'tick on the lines that stand for a deposit billed by the vendor')
    print(dpid())
if step=='rules':
    w=Sheet(POL,'PURCHASE-B10','purchase'); D=dpid()
    for n in ['A product line needs a product','A product line needs its unit']:
        r=w.rule(n); g=r['filters'][0]; base=copy.deepcopy(g['groupFilters'][0])
        if any(x['controlId']==D for x in g['groupFilters']): print('there',n); continue
        base.update(controlId=D,dataType=36,filterType=6,values=['1'],value='',spliceType=1); g['groupFilters'].append(base)
        w.save_rule(r,'a down payment line has no product and no unit')
if step=='confirm':
    D=dpid(); f=Flow('6b1fb7319f49f7a967f9e4cd','PURCHASE-B10','purchase')
    try:
        def ch(d):
            c=d['filters'][0]['conditions'][0]; n=copy.deepcopy(c[-1]); n.update(filedId=D,filedValue='Down payment',filedTypeId=36,conditionId='30',conditionValues=[],sourceType=0,advancedSetting=None); c.append(n)
        f.set('Product lines with no product',ch); f.publish(['Product lines with no product'],'a down payment line may be without a product')
    except BaseException as e: print('ERR',repr(e)); f.drop(); raise
