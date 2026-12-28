"""E2E-SVC-B5: the cost line of a cancelled visit goes away (it was set to 0.00). The same step as in 'Fleet - A service is deleted'."""
import json,sys,copy,re; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from fixlib import *
from mrpr_same import order_only
from mrpr_tree import cond
W='6b2ab802becccd95cfa4bb3a'; OLD='It costs nothing'; NEW='Take its line away'
src=json.load(open(f'{UAT}/health/wfd/6b2ab86ce4b29d3f7da8f260.json')); m=copy.deepcopy([x for x in src['det'].values() if x.get('name')=='Take its lines away'][0])
f=Flow(W,'E2E-SVC-B5','mrpr')
try:
    say('  keep is:',re.sub(r'\s+',' ',[l for l in f.code('What it costs').split('\n') if 'keep' in l][-1])[:300]); st=f.rows[0]; old=f.id(OLD); path=[r['id'] for i,r in enumerate(f.rows) if i+1<len(f.rows) and f.rows[i+1]['id']==old][0]; say('  after',f.nodes[path]['name'],path)
    for q in m['filters']:
        for g in q['conditions']:
            for c in g:
                for v in c['conditionValues']:
                    if v.get('nodeId')==src['start']: v.update(nodeId=st['id'],nodeName=st['name'])
    n=f.add(path,MANY,NEW,action='413',ws=m['appId'])
    flt=m['filters']
    for q in flt:
        for g in q['conditions']:
            for c in g: c.update(nodeId=n,nodeName=NEW)
    f.set(n,{**{k:v for k,v in m.items() if k not in('name','id')},'filters':flt}); f.remove(OLD,replaced=True); f._read(); d=f.d(NEW)
    say('  takes away:',d.get('actionId'),[cond(q['conditions']) for q in d['filters']]); i=[k for k,r in enumerate(f.rows) if r['name']==NEW][0]; [say('   ','  '*r['depth']+r['name']) for r in f.rows[i-4:i+3]]
    if '--publish' in sys.argv: f.publish([NEW,OLD]+order_only(f,[NEW,OLD]),'The cost line of a cancelled visit goes away')
    else: say('  differs:',{k:v[:1] for k,v in f.diff(quiet=True).items()}); f.drop()
except Exception: f.drop(); raise
