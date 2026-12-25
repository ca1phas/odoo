import sys; sys.path.insert(0,'tmp-mrp'); sys.path.insert(0,'.')
from fixlib import *
from ct import codetest
import traceback
F='WMSD-B2'; CR='6b2df52fee32e0febcf4f610'
def sub(c,pairs):
    for a,b in pairs:
        assert c.count(a)==1,(c.count(a),a); c=c.replace(a,b)
    return c
def job(wid,codestep,pairs,prod,writes,sample,what):
    f=Flow(wid,F,'mrp')
    try:
        nid=f.id(codestep)
        def ch(d):
            d['code']=sub(d['code'],pairs)
            d['inputDatas'].append({'name':'olddiff','value':f'${prod}-{CR}$','type':None,'nodeId':''})
        f.set(nid,ch)
        r=codetest(f,nid,sample)
        if (r.get('data') or {}).get('status') not in (1,None) : raise Stop('code test')
        print('OUT',{c['controlId']:c.get('value') for c in r['data']['controls']})
        may=[f.nodes[nid]['name']]
        for st,out in writes:
            def wr(d):
                x=copy.deepcopy(next(y for y in d['fields'] if y['fieldId'] in ('6b17923ca62994a5e39828b8',)))
                x.update(fieldId=CR,desc='',alias='x_valuation__cost_rounding')
                if out is None: x.update(isClear=False,fieldValue='0',fieldValueId='',nodeId='',nodeAppId='',nodeName='',sureNodeId='',fieldValueName='',nodeAppType=None,nodeTypeId=None,nodeActionId='')
                else: x.update(fieldValueId=out,fieldValueName=out)
                d['fields'].append(x)
            f.set(st,wr); may.append(f.nodes[f.id(st)]['name'])
            print([(y['fieldId'][-4:],y.get('fieldValue'),y.get('fieldValueId')) for y in f.d(st)['fields']])
        f.publish(may,what)
    except BaseException:
        traceback.print_exc(); f.drop(); sys.exit(1)
which=sys.argv[1:]
if 'avco' in which:
    job('6b28b7d2fde3866cd8b3fef2','The new average cost',[
     ('old = num(input.old);','old = num(input.old) + num(input.olddiff);'),
     ('R(R(total * R(cost)) - R(prev * old))','R(R(total * cost) - R(prev * old))'),
     ('newcost: R(cost).toFixed(2),','newcost: R(cost).toFixed(2), rounding: (cost - R(cost)).toFixed(8),'),
     ('// product\'s unit; old: the product\'s cost;','// product\'s unit; old, olddiff: the product\'s cost, and what rounding it to sen left off (rounding gives the new one back);')],
     '6b28b857fde3866cd8b40517',[("Set the product's cost to the average",'rounding')],
     {'price':20,'lineq':1,'q':1,'old':'10.33','olddiff':'0.00333333','held':4,'opened':0,'base':1},'the average cost is kept with what rounding to sen leaves off, so the value of stock is the sum of its movements')
if 'fifo' in which:
    job('6b2905c2ffa867db91e50f29','The FIFO value',[
     ("newcost = lastIn ? lastIn.value / lastIn.qty : num(input.old);","newcost = lastIn ? lastIn.value / lastIn.qty : num(input.old) + num(input.olddiff);"),
     ('R(after * R(newcost))) - R(before * num(input.old)))','R(after * newcost)) - R(before * (num(input.old) + num(input.olddiff))))'),
     ('newcost: R(newcost).toFixed(2),','newcost: R(newcost).toFixed(2), rounding: (newcost - R(newcost)).toFixed(8),'),
     ("//      (the product's cost now), and one list","//      (the product's cost now; olddiff: what rounding it to sen left off), and one list")],
     '6b28b857fde3866cd8b40517',[("Set the product's cost to the stock's value per unit",'rounding')],
     {'me':'a','kind':'in','qty':3,'price':10,'lineq':3,'base':3,'old':0,'ids':'["a","b"]','kinds':'["in","in"]','qtys':'["3","8"]','values':'["30","165"]','dates':'["2026-12-25 02:00:00","2026-12-25 01:00:00"]','ctimes':'["2026-12-25 02:00:00","2026-12-25 01:00:00"]','held':11,'curvalue':30},'the FIFO cost is kept with what rounding to sen leaves off, so the value of stock is the sum of its movements')
if 'worth' in which:
    job('6b17952e9f49f7a967027677','What it is worth',[
     ("var cost = num(input.cost), value = 0, account = '', std = cost, amount = 0;","var cost = num(input.cost) + num(input.olddiff), value = 0, account = '', std = cost, amount = 0, per = null;"),
     ("      cost = curCost;\n","      cost = curCost;\n      // and its value: the cost it shows is rounded, so its quantity times that cost can be a few sen off\n      if (has(input.cur_value) && Q(num(input.cur_qty)) !== 0) per = Math.abs(num(input.cur_value) / num(input.cur_qty));\n"),
     ("value = R(cost * q) * (kind === 'out' ? -1 : 1);","value = R((per === null ? cost : per) * q) * (kind === 'out' ? -1 : 1);"),
     ("cost (the product's), oret","cost (the product's), olddiff (what rounding that cost to sen left off), oret")],
     '6b17954037de72479d3660c3',[],
     {'mode':'move','status':'Done','done':'["Done"]','keeps':1,'src':'Internal','dst':'Customer','valued':'["Internal","Transit"]','srcrel':'11111111-1111-1111-1111-111111111111','dstrel':'21111111-1111-1111-1111-111111111111','base':12,'lineq':12,'cost':'17.73','olddiff':'-0.00272727','cur_kind':'out','cur_value':'-140','cur_cost':'11.67','cur_qty':'-12','cur_amount':'-140','coacc':'31111111-1111-1111-1111-111111111111','cur_acc':'31111111-1111-1111-1111-111111111111'},'a movement is valued at the cost before rounding, and keeps its value when it is looked at again')
if 'hand' in which:
    job('6b179eeca7d279fdd106d226','What changed',[
     ("adj: money(R(c * own) - R(old * own))","adj: money(R(c * own) - R((old + num(input.olddiff)) * own))"),
     ("oldv: money(old * on)","oldv: money((old + num(input.olddiff)) * on)"),
     ("// mode 'cost'     In: cost logged (the product's cost, and the one last noted),","// mode 'cost'     In: cost logged (the product's cost, and the one last noted), olddiff (what rounding that one to sen left off),")],
     '6b179eeca7d279fdd106d227',[('Note the cost on the product',None)],
     {'mode':'cost','cost':20,'logged':'17.73','olddiff':'-0.00272727','keeps':1,'onhand':11,'ownm':11,'owno':0},'a cost typed by hand is noted from the exact value before it, and has no rounding')
if 'carry' in which:
    job('6b2b1cf6becccd95cfed5a2b','What it does to the goods since',[
     ("q = Math.abs(num(input.qty)), cost = num(input.cost);","q = Math.abs(num(input.qty)), cost = num(input.cost) + num(input.olddiff);"),
     ("newcost: Math.abs(R(newcost) - R(cost)) >= 0.005 ? money(newcost) : '',","newcost: Math.abs(newcost - cost) >= 0.0000005 ? money(newcost) : '', rounding: (newcost - R(newcost)).toFixed(8),"),
     ("//                cost (the product's), held opened","//                cost (the product's), olddiff (what rounding it to sen left off), held opened")],
     '6b2b1d10ffa867db91dac559',[("Set the product's cost",'rounding')],
     {'mode':'carry','extra':10,'method':'First In First Out (FIFO)','options':'{}','me':'b','kind':'in','qty':3,'value':30,'amount':30,'date':'2026-12-25 02:00:00','ctime':'2026-12-25 02:00:00','cost':'17.73','olddiff':'-0.00272727','held':11,'opened':0,'n':1,'inlater':3,'outlater':0,'ids':'["b"]','kinds':'["in"]','qtys':'["3"]','values':'["30"]','amounts':'["30"]','dates':'["2026-12-25 02:00:00"]','ctimes':'["2026-12-25 02:00:00"]'},'a later change of a receipt\'s value sets the cost with what rounding leaves off')
