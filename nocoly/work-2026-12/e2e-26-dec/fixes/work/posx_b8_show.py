import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
import fixlib; _fn=fixlib._fn; _clean=fixlib._clean
W='6b282ac3fde3866cd8a4f5cf'
i=wf_info(W); say(i)
raw=_fn.get_nodes(s,W); rows=[r for r in _fn.summarize_flow_nodes(raw,W)['nodes'] if not r.get('detached')]
for r in rows:
    say('  '*r['depth']+f"- {r['name']} ({r['type']} {r.get('type_name')} a{r.get('action')}) {r['id']}")
for r in rows:
    d=_fn.get_node_detail(s,W,r['id'],r['type']); d=_clean(d.get('data',d))
    if r['type'] in (7,6,13,0): say(r['name'],json.dumps({k:v for k,v in d.items() if v not in (None,'',[],{},False) and k not in ('id','name','type','desc')},ensure_ascii=False)[:1500])
