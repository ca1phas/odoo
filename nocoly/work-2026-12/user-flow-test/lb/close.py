"""a finished order is closed only when none of its products is still on its way into stock"""
import sys
from lib import *
from lib import _wf,_fn
PF=[c for c in Sheet('Stock Moves').controls if c['controlName']=='Production Order for finished products'][0]; print(PF['controlId'],PF['type'])
f=Flow('6b2aae8ee4b29d3f7da03467','MRP-B19','mrp'); MS='6ac322a60e590eb436fe2d95'
try:
    st=next(i for i,r in f.nodes.items() if r['type']==0); sn=f.nodes[st]['name']
    n=f.add(f.id('One of its by-products'),SEARCH,'A product still on its way into stock',action='406',ws=SM); nm='A product still on its way into stock'
    f.set(n,{'appId':SM,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,nm,7,'406',PF['controlId'],PF['controlName'],29,'33',[ref(st,sn,0,'','rowid','Record ID')],1),
        cond(n,nm,7,'406',MS,'Status',11,'10',[const({'key':'970f8058-d510-473a-aaa6-790ff3cfdedd','value':'Done'})]),cond(n,nm,7,'406',MS,'Status',11,'10',[const({'key':'b8679c1c-9a44-4f34-8751-f6906ad30d9f','value':'Cancelled'})])]]}]})
    y=next(r['id'] for r in f.rows if r['type']==PATH and r['name']=='Yes'); c=copy.deepcopy(f.det[y]['conditions']); print(len(c),'groups')
    for g in c: g.append(cond(n,nm,7,'406','rowid','Record ID',2,'8'))
    f.set(y,lambda d:d.update(operateCondition=c,conditions=c)); f.show(); print([[(x['filedValue'],x['conditionId'],x['nodeName']) for x in g] for g in f.det[y]['conditions']])
    if 'publish' in sys.argv: f.publish(['A product still on its way','Yes'],'A finished order is closed only when no by-product of it still waits to be put into stock (its lot could not be named on a closed order)')
    else: f.drop()
except Exception as e: print('ERROR',e); f.drop(); raise
