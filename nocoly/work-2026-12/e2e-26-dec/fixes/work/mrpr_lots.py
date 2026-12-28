"""does the return of one lot take another lot whose name begins alike?  runs the stored code of the two steps with sample values, saves nothing"""
import json,sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn
W='6b0f81ded8ba16a402f3b622'
def run(rows,name,vals):
    r=[x for x in rows if x['name']==name][0]; d=_fn.get_node_detail(s,W,r['id'],CODE); d=d.get('data',d)
    t=_fn.test_code(s,W,r['id'],d['code'],[{'name':i['name'],'value':vals.get(i['name'],''),'type':i.get('type')} for i in d['inputDatas']],action_id=d.get('actionId') or '102'); t=t.get('data',t)
    return {c['controlName']:c.get('value') for c in t.get('controls') or []},[i['name'] for i in d['inputDatas']]
def both(A,B):
    rows=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,W),W)['nodes'] if not r.get('detached')]
    o,_=run(rows,'Only what the original transfer brought',{'id':'["L2"]','lot':json.dumps([B]),'own':'[""]','qty':'["5"]','uf':'["1"]','pf':'["1"]','me':'m1','used':'{}'}); say('  brought:',o.get('used'))
    P,L='d7233fc4-bf8f-4a10-b156-5cb6b1f00d70','6ac322a5'; k=lambda lot:json.dumps(['p',P,lot,'',''])
    v={'demand':'5','planned':'0','used':o.get('used'),'root':'WH/Stock','ids':json.dumps(['aaaaaaaa-1','bbbbbbbb-2']),'free':'["5","5"]','path':'["WH/Stock","WH/Stock"]','lot':json.dumps([A,B]),'pkg':'["",""]','own':'','keys':json.dumps([k('11111111-a'),k('22222222-b')])}
    o,n=run(rows,'How many balances - oldest first',v); say('  stock lines taken (aaaaaaaa is',A+', bbbbbbbb is',B+'):',json.loads(o.get('used') or '{}').get('*take'))
if __name__=='__main__':
    say('lots that begin alike, the second one came in with the transfer that is returned:'); both('LOT-2026-001','LOT-2026-002'); say('lots that differ at once:'); both('A-100','B-200')
