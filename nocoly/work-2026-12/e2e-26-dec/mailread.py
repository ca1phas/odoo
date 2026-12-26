import json,concurrent.futures as cf
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R='/tmp/claude-0/s/540252497051/scratchpad/uft'; s=Session.load('nocoly'); M=[m for m in json.load(open(f'{R}/health/mailnodes.json')) if m['on'] and not m['name'].startswith('ZZ')]
def one(m):
    d=fn.get_node_detail(s,m['wf'],m['node'],11); return m,(d.get('data',d) if isinstance(d,dict) else d)
with cf.ThreadPoolExecutor(9) as ex: r=list(ex.map(one,M))
json.dump([dict(m,detail=d) for m,d in r],open(f'{R}/health/maildetails.json','w'),ensure_ascii=False,indent=1)
HEAVY={'appList','controls','flowNodeList','flowNodeAppDtos','addControls','selectNodeObj','relationControls','flowNodeMap','formulaMap','template'}
d=r[0][1]; print({k:(str(v)[:160]) for k,v in d.items() if k not in HEAVY and v not in(None,'',[],{},False)})
