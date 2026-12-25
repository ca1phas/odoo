import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
from fixlib import _fn,_wf,_ws
# d.py wf step...   compact settings
def c(x):
    if isinstance(x,dict): return {k:c(v) for k,v in x.items() if v not in (None,'',[],{},False) and k not in ('advancedSetting','flowNodeMap','controls','flowNodeList','appList','relationControls','desc','nodeType','appType','icon','iconColor','avatar','nodeTypeId','nodeAppType','sourceType','addType','enumDefault','nodeActionId','fieldValueDefault','sourceControlType','subActionFields','formulaMap','templates','flowNodeAppDtos','controlName_')}
    if isinstance(x,list): return [c(v) for v in x]
    return x
det={}
nid=sys.argv[1]
nodes=_fn.summarize_flow_nodes(_fn.get_nodes(s,nid),nid)['nodes']
for a in sys.argv[2:]:
    for r in nodes:
        if r['name']==a or r['id']==a:
            print('##',r['name'],json.dumps(c(_fn.get_node_detail(s,nid,r['id'],r['type'])),ensure_ascii=False)[:2600])
