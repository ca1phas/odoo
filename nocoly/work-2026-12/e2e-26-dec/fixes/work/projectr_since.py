"""what changed in a workflow since the copy of 19:00 (read only)"""
from projectr_lib import *
def now_(w):
    raw=fn.get_nodes(s,w); rows=[r for r in fn.summarize_flow_nodes(raw,w)['nodes'] if not r.get('detached')]; out={}
    for r in rows:
        d=fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d); out[r['id']]=(r,clean(d))
    return out
for w in sys.argv[1:]:
    i=wf_info(w); say('==',i['name'],'| last',i['last'],i['by'],'status',i['status'])
    o=json.load(open(f'health/wfd/{w}.json')); a={k:v for k,v in o['det'].items()}; b=now_(w)
    for k,(r,d) in b.items():
        if k not in a: say('   new step',r['name'],r['type'],'|',json.dumps({x:y for x,y in d.items() if x in('conditions','filters','selectNodeId','subProcessName','actionId','fields')},ensure_ascii=False)[:300]); continue
        t=o['nodes'].get(k,{}).get('typeId'); q=keys(canon(Flow._dec(clean(a[k]),t)),canon(Flow._dec(d,t)))
        q=[x for x in q if not re.match(r'\.(processList|subProcessVariables|typeId|nodeTypeId|controls)',x)]
        if q: say('   changed',r['name'],[x[:260] for x in q[:6]])
    for k in a:
        if k in o['nodes'] and k not in b and o['nodes'][k].get('typeId') not in (None,) and any(r for r in [o['nodes'][k]] if r.get('name') not in ('Manual node operation details',)) and k!='643386f31774b22055074673' : say('   gone',a[k].get('name') or o['nodes'][k].get('name')) if a[k].get('name') else None
