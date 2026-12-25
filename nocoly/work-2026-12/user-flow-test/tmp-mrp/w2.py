import sys; GO='go' in sys.argv; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
L=json.load(open('tmp-mrp/live.json')); dl=[n for n in L['6b2b28c6ffa867db91e366e1']['nodes'] if n['name']=='A pause'][0]; print(dl['action'],{k:v for k,v in dl['d'].items() if v not in(None,'',[],{},False) and k!='flowNodeList'})
C='''// The average cost once the receipt is valued: what all the stock is worth over how much there is. Lines received at the same moment are all counted.
// In: amounts (the value of all movements), changes (what cost changes and the opening added), held, opened (quantities), before (the stock before this receipt),
//   cost, rounding (the average worked out for this receipt alone: kept when more had left than there was, or when the sums say nothing).
// Out: newcost (to the sen), rounding (what that left off).
function num(v) { var n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/,/g, '')); return isFinite(n) ? n : 0; }
function R(x) { return Math.round((x + (x < 0 ? -1 : 1) * 1e-9) * 100) / 100; }
var total = num(input.held) + num(input.opened), worth = num(input.amounts) + num(input.changes), cost = num(input.cost) + num(input.rounding);
if (num(input.before) > -0.00005 && total > 0.00005 && worth > 0) cost = worth / total;
output = { newcost: R(cost).toFixed(2), rounding: (cost - R(cost)).toFixed(8) };
'''
f=Flow('6b28b7d2fde3866cd8b3fef2','WMSD-B2','mrp')
try:
    P='6b28b857fde3866cd8b40517'; code=f.id('The new average cost'); v=f.id('Value the receipt at its price')
    p=f.add(v,DELAY,'A pause, so that lines received together are all valued',action=dl['action'] or ''); keep={k:x for k,x in dl['d'].items() if k not in('name','flowNodeList','desc','alias','formulaMap')}; f.set(p,keep)
    def summ(after,name,src,ctrl):
        d=f.d(src); old=f.id(src); n=f.add(after,FORMULA,name,action='107',ws=d['appId']); fl=json.loads(json.dumps(d['filters']).replace(old,n).replace(d['name'],name)); f.set(n,{'appId':d['appId'],'appType':1,'actionId':'107','filters':fl,'reportControlId':ctrl,'reportType':3}); return n
    a=summ(p,'What its movements are worth now','What its valued moves hold','6b17a888e65be97d2481de5c')
    h=summ(a,'What its movements hold now','What its valued moves hold','6b1792347b41a95eb7211642')
    c=summ(h,'What changes of its cost added','What it opened with','6b179250050e3b2a11cf36da')
    f.set(c,lambda d:d.update(filters=[{**d['filters'][0],'conditions':[[x for x in d['filters'][0]['conditions'][0] if x['filedTypeId']==29]]}]))
    k=f.add(c,CODE,'The average of all of it',action='102')
    ins=[('amounts',f'${a}-number_fx_id$'),('changes',f'${c}-number_fx_id$'),('held',f'${h}-number_fx_id$'),('opened',f"${f.id('What it opened with')}-number_fx_id$"),('before',f'${code}-before$'),('cost',f'${code}-newcost$'),('rounding',f'${code}-rounding$')]
    f.set(k,lambda d:d.update(code=C,inputDatas=[{'name':n,'value':x} for n,x in ins],maxRetries=1))
    t=dict(amounts='32.00',changes='',held='3',opened='',before='1',cost='8.44',rounding='0'); r=_fn.test_code(s,f.wid,k,C,[{'name':n,'value':t[n]} for n,_ in ins],action_id='102'); print([(x['controlId'],x['value']) for x in r['data']['controls']])
    def to(d):
        n=0
        for x in d['fields']:
            if x.get('nodeId')==code or code in str(x.get('fieldValue')): 
                x.update(json.loads(json.dumps({q:x.get(q) for q in('nodeId','sureNodeId','fieldValue')}).replace(code,k))); x['nodeName']='The average of all of it'; n+=1
        print('   moved',n)
    f.set("Set the product's cost to the average",to); f.set('Show the cost on the product',to)
    f.show(); print(f.check()[1][-300:].replace('\n',' ')); print(list(f.diff(quiet=True)))
    if GO: f.publish(['A pause','What its movements are worth now','What its movements hold now','What changes of its cost added','The average of all of it',"Set the product's cost to the average",'Show the cost on the product'],'the average cost is the worth of all stock over its quantity, so lines received at the same moment are all counted')
    else: f.drop()
except BaseException as e: import traceback; traceback.print_exc(); f.drop()
