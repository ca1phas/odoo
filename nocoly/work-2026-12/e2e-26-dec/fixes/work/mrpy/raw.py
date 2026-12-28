import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s,_fn,_clean
W=sys.argv[1]; q=[x.lower() for x in sys.argv[2:]]
rows=[r for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,W),W)['nodes'] if not r.get('detached')]
for r in rows:
    if any(x in r['name'].lower() for x in q):
        d=_fn.get_node_detail(s,W,r['id'],r['type']); d=_clean(d.get('data',d)); d={k:v for k,v in d.items() if v not in(None,'',[],{},False)}
        print('##',r['name'],r['id'],'type',r['type'],'action',r.get('action')); print(json.dumps(d,ensure_ascii=False)[:1700])
