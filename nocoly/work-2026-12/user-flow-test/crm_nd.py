import sys,json
import fixlib as F
from hap_cli.core import flow_node as fn
wid,want=sys.argv[1],sys.argv[2:]
rows=fn.summarize_flow_nodes(fn.get_nodes(F.s,wid),wid)['nodes']
for r in rows:
    if r['id'] in want or r['name'] in want:
        d=fn.get_node_detail(F.s,wid,r['id'],r['type']); d=F._clean(d.get('data',d))
        def sl(o):
            if isinstance(o,dict): return {k:sl(v) for k,v in o.items() if v not in(None,'',[],{},False) and k not in('processList','controls','formulaMap','appList','flowNodeAppDtos','code','flowNodeList','addControls','options','advancedSetting','relationControls')}
            if isinstance(o,list): return [sl(x) for x in o]
            return o
        print(r['name'],r['type'],json.dumps(sl(d),ensure_ascii=False)[:2600],'\n')
