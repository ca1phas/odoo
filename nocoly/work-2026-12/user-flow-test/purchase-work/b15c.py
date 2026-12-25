import sys; sys.path.insert(0,'.')
from fixlib import *
F=open('purchase-work/b15.id').read().strip(); PO='6b1fa8816833155b66a6260a'
T='6b2a2b99f628c04aa366191c'; EXP='6b1fa881a62994a5e39a2c26'; KEY='6b2a823160452c88e555a715'; PL=ws_id('Purchase Order Lines')
f=Flow('6b2a2b99f628c04aa366191b','PURCHASE-B15','purchase')
try:
    c=f.add('Their Deadline',CODE,'Was the day entered by hand?',None,action='102')
    d=f.d(c); print({k:(v if k!='code' else str(v)[:60]) for k,v in d.items() if k in ('code','inputDatas','actionId','version','testMap')})
    def sc(d):
        d['code']="""// The day of an order is worked out from its lines, or entered by hand (then every line takes it, as in Odoo: purchase_order.py onchange_date_planned).
// In: expected, the order's Expected Arrival; key, the day last worked out from the lines. Out: typed '1' when it was entered by hand.
function when(v) { var m = /(\\d{4})[-\\/](\\d{1,2})[-\\/](\\d{1,2})(?:[ T](\\d{1,2}):(\\d{2}))?/.exec(String(v === undefined || v === null ? '' : v)); return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : 0; }
output = { typed: when(input.expected) && when(input.expected) !== when(input.key) ? '1' : '0' };
"""
        d['inputDatas']=[{'name':'expected','value':f'${T}-{EXP}$','type':2},{'name':'key','value':f'${T}-{KEY}$','type':2}]
    f.set(c,sc); f.results(c,{'expected':'2026-12-20 09:00','key':'2026-12-19 09:00'}); f._read()
    b=f.add(c,BRANCH,'Then its lines take it',None,extra={'gatewayType':2})
    paths=[i for i in f.added if f.nodes[i]['type']==PATH]; print(paths)
    f.show()
    y,n=sorted(paths)   # as they stand in the tree
    ref=json.load(open('purchase-work/scan.json'))
    ex=[json.loads(x[4]) for w,o in ref if w['id']=='6b2a82d1f628c04aa39e07de' for x in o if x[0].endswith('817bf8')][0]
    cond=json.loads(json.dumps(ex['conditions'],ensure_ascii=False).replace('6b2a82d6ffa867db915eac98',c).replace('Work out the date','Was the day entered by hand?').replace('"change"','"typed"'))
    f.set(y,lambda d:d.update(name='Yes',operateCondition=cond)); f.set(n,lambda d:d.update(name='No'))
    m=f.add(y,MANY,'Its lines are expected that day',None,action='412',ws=PL)
    src=f.d('Its open receipts are planned for that day'); lk=json.loads([x[4] for w,o in ref if w['id']=='6b2a82d1f628c04aa39e07de' for x in o if x[1]=='The line that gives the date'][0])
    cs=lk['filters'][0]['conditions'][0]
    rel=copy.deepcopy(cs[0]); prod=copy.deepcopy(cs[1]); print('second condition',prod['filedValue'],prod['conditionId'],prod['conditionValues'],[ (x['filedValue'],x['conditionId']) for x in cs])
    for x in (rel,prod): x.update(nodeId=m,nodeName='Its lines are expected that day',nodeType=13,actionId='412')
    rel['conditionValues'][0].update(nodeId=T,nodeName='The promised date changes',nodeType=0,actionId='')
    print('NEW',{k:str(v)[:50] for k,v in f.d(m).items()})
    def sm(d):
        d.update(appId=PL,appType=1,actionId='412',conditions=[]); d.pop('formulaMap',None)
        d['filters']=[{'spliceType':1,'conditions':[[rel,prod]]}]
        x=copy.deepcopy(src['fields'][0]); x.update(fieldId=F,alias='date_planned'); d['fields']=[x]
        for k in ('sorts','execute'): 
            if k in src: d[k]=copy.deepcopy(src[k])
    f.set(m,sm); q=f.d(m); assert len(q['filters'][0]['conditions'][0])==2 and q['fields']; print('exec',q.get('execute')); print('FILTERS',[(x['filedValue'],x['conditionId'],[(v['nodeId'],v['controlId']) for v in x['conditionValues']]) for g in q['filters'] for y1 in g['conditions'] for x in y1],'FIELDS',[(x['fieldId'],x['nodeId'],x['fieldValueId']) for x in q.get('fields') or []]); f.show(); print(json.dumps(f.d(y).get('conditions'))[:500]); f.diff()
    if 'go' in sys.argv: f.publish(['Was the day entered by hand?','Then its lines take it','Yes','No','Its lines are expected that day'],'a day entered by hand on the order goes to all its lines'); raise SystemExit(0)
    f.drop()
except Exception as e: print('ERR',repr(e)[:700]); f.drop()
