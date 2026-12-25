import sys, base64, json
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
for w in sys.argv[1:]:
    st=fn.get_nodes(s,w); rows=fn.summarize_flow_nodes(st,w)['nodes']
    for r in rows:
        if r.get('detached') or r.get('type_name')!='CODE': continue
        d=fn.get_node_detail(s,w,r['id'],r['type']); d=d.get('data',d)
        c=d.get('code') or ''
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        fnm=f"code-{w[-6:]}-{r['id'][-6:]}.js"
        open(fnm,'w').write('// '+r['name']+'\n'+c+'\n// INPUTS '+json.dumps(d.get('inputDatas'),ensure_ascii=False))
        print(w,r['name'],fnm,len(c))
