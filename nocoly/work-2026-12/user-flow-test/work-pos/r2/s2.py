import sys; sys.path.insert(0,'.')
from fixlib import *
t=Sheet('Transfer'); print('reverse on Transfer:',[c['controlName'] for c in t.controls if c['controlId']=='6b2e2af84c38d63d3e83f3b5' or c.get('sourceControlId')=='6b2e2af84c38d63d3e83f3b4'])
w=Sheet('POS Orders','POS-B11','pos2'); ch={}
new=w.c('Return Transfer')
if new['row']>9000:
    for c in w.controls:
        if 14<=c['row']<9000: ch[c['controlId']]={'row':c['row']+1}
    ch[new['controlId']]={'row':14,'col':0,'size':6,'sectionId':w.c('Delivery Transfer').get('sectionId','')}
q='6ad9d4bfcf181d9d8633a2ba'
flt=json.dumps([{"controlId":q,"dataType":6,"spliceType":1,"filterType":13,"dateRange":0,"dateRangeType":0,"value":"0","values":[],"minValue":"","maxValue":"","isAsc":False,"dynamicSource":[],"advancedSetting":None,"isGroup":False,"groupFilters":None,"emptyRule":0}])
if not (w.c('Refundable Qty')['advancedSetting'] or {}).get('filters'):
    i=w.c('Refundable Qty')['controlId']; ch.setdefault(i,{})
    ch[i]['advancedSetting']={'filters':flt}
if ch: w.change(ch,'Return Transfer stands under Delivery Transfer; Refundable Qty counts only goods sold, not goods taken back on the same order')
w.load(); print(json.dumps(w.c('Refundable Qty')['advancedSetting'])[:500])
r=w.rule('An inventory error shows'); 
try: w.rule('A return transfer shows')
except Exception:
    n=copy.deepcopy(r); n.pop('ruleId',None); n['name']='A return transfer shows on an order that has one'
    b=json.dumps(n).replace(w.c('Inventory Error')['controlId'],w.c('Return Transfer')['controlId']); n=json.loads(b)
    for g in n['filters']:
        for f in (g.get('groupFilters') or [g]): 
            if f.get('controlId')==w.c('Return Transfer')['controlId']: f['dataType']=29
    print(json.dumps(n,ensure_ascii=False)[:900]); w.save_rule(n,'the field shows only when the order has one')
