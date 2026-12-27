"""E2E-POS-B2, the other half: the workflow that fills a new transfer looks first whether the transfer is still there (recipe: BUILDING.md, "A guard")"""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fixlib import *
from fixlib import _fn
from mrpr_same import order_only
W='6ac5ac57c95312eaa1687e27'; LOOK,ASK,YES,NO='The transfer, if it is still there','Is it still there?','It is','It is gone'
nb=json.load(open(f'{UAT}/health/wfd/6b222636a418ccd6c0c04bd9.json'))['det']; by=lambda n:copy.deepcopy([x for x in nb.values() if x.get('name')==n][0])
f=Flow(W,'E2E-POS-B2','mrpr')
try:
    st=f.rows[0]; had=set(f.nodes)
    if any(r['name']==LOOK for r in f.rows): raise Stop('it is there already')
    m=by(LOOK); n=f.add(st['id'],SEARCH,LOOK,action='406',ws=m['appId']); flt=m['filters']
    for q in flt:
        for g in q['conditions']:
            for c in g:
                c.update(nodeId=n,nodeName=LOOK)
                for v in c['conditionValues']: v.update(nodeId=st['id'],nodeName=st['name'])
    f.set(n,{**{k:v for k,v in m.items() if k!='name'},'filters':flt})
    _fn.add_node(s,W,BRANCH,n,name=ASK,extra={'gatewayType':2,'moveType':1}); f._read(); new=[i for i in f.nodes if i not in had and i!=n]; f.added|=set(new)
    mp=f.raw['data']['flowNodeMap'] if 'data' in f.raw else f.raw['flowNodeMap']; gate=[i for i in new if f.nodes[i]['type']==BRANCH][0]; p1,p2=mp[gate]['flowIds'][:2]
    say('  first path goes on with',(mp.get(mp[p1].get('nextId')) or {}).get('name'),'| second with',(mp.get(mp[p2].get('nextId')) or {}).get('name'))
    c=by(YES)['conditions']; c[0][0].update(nodeId=n,nodeName=LOOK); f.set(p1,{'conditions':c,'name':YES}); f.set(p2,{'name':NO}); f._read(); f.show()
    d=f.d(n); say('  looks for:',d.get('executeType'),[[(c['filedValue'],c['conditionId'],[(v.get('nodeName'),v.get('controlId')) for v in c['conditionValues']]) for c in g] for q in d['filters'] for g in q['conditions']])
    mine=[LOOK,ASK,YES,NO]
    if '--publish' in sys.argv: f.publish(mine+order_only(f,mine),'The workflow that fills a new transfer looks first whether it is still there')
    else: say('  differs:',{k:len(v) for k,v in f.diff(quiet=True).items()}); f.drop()
except Exception: f.drop(); raise
