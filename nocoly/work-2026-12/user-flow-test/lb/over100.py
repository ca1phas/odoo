"""python3 lb/over100.py [publish]   Produce All: the finished goods of an order of more than 100 serial numbers are counted in full"""
import sys
from lib import *
QTY='6ac3239c0e590eb436fe2de4'; LOT='6ac327555e337edf2bf1bfaa'; NAME='6ac3239c0e590eb436fe2de9'
f=Flow('6b200e7b7550ca82e61f3b4e','MRP-B19','mrp')
try:
    L=f.id('Its finished goods, line by line'); K=f.id('Can the finished goods come in?'); d=f.det[L]
    base=json.loads(json.dumps(d['filters'])); assert len(base)==1 and len(base[0]['conditions'])==1, base
    def total(after,name,more=()):
        n=f.add(after,FORMULA,name,action='107',ws=SML); c=[]
        for x in base[0]['conditions'][0]:
            y=copy.deepcopy(x); y.update(nodeId=n,nodeName=name,nodeType=18,actionId='107'); c.append(y)
        c+=[cond(n,name,18,'107',*m) for m in more]
        f.set(n,{'appId':SML,'appType':1,'actionId':'107','execute':True,'reportControlId':QTY,'reportType':3,'nullZero':True,'filters':[{'spliceType':1,'conditions':[c]}]}); return n
    a=total(L,'How many finished goods it names'); b=total(a,'How many of them have no number',[(LOT,'Lot/Serial Number',29,'32'),(NAME,'Lot/Serial Number Name',2,'8')])
    c=f.code(K); old="var own = kindOf(input.own), wanted = Number(txt(input.wanted).replace(/,/g, '')) || 0;\n"; assert c.count(old)==1
    new=old+"// 26 Dec 2026: a list hands over its first 100 lines only; from there on the two steps before have counted the whole transfer.\n"\
        "if (n >= 100) {\n  var bareOnes = Number(txt(input.bare).replace(/,/g, '')) || 0;\n  named = (Number(txt(input.units).replace(/,/g, '')) || 0) - bareOnes;\n"\
        "  if (!words && own && bareOnes > 0) {\n    words = own === 'serial' ? 'its product goes by unique serial number, and a line of its Finished Products Transfer has none yet'\n      : 'its product goes by lot, and its Finished Products Transfer names no lot yet for ' + bareOnes;\n  }\n}\n"
    new=c.replace(old,new); open('lb/over100.js','w').write(new)
    f.set(K,lambda x:x.update(code=new,inputDatas=x['inputDatas']+[{**copy.deepcopy(x['inputDatas'][-1]),'name':'units','value':f'${a}-number_fx_id$'},{**copy.deepcopy(x['inputDatas'][-1]),'name':'bare','value':f'${b}-number_fx_id$'}]))
    for n in (a,b): print(f.nodes[n]['name'],json.dumps([[(c['filedId'][-6:],c['filedTypeId'],c['conditionId'],[(v.get('nodeId'),v.get('controlId'),v.get('value')) for v in c['conditionValues']]) for c in g] for g in f.d(n)['filters'][0]['conditions']]),{k:f.d(n).get(k) for k in ('reportControlId','reportType','nullZero','actionId')})
    print([ (i['name'],i['value']) for i in f.d(K)['inputDatas']])
    f.diff()
    if 'publish' in sys.argv: f.publish(['How many finished goods it names','How many of them have no number','Can the finished goods come in?'],'An order of more than 100 serial numbers can be produced: all lines are counted, not only the first 100')
    else: f.drop()
except Exception as e: print('ERROR',type(e).__name__,e); f.drop(); raise
