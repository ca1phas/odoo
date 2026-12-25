import sys,base64,re
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); wid,step=sys.argv[1],sys.argv[2]
st=fn.get_nodes(s,wid)
for r in fn.summarize_flow_nodes(st,wid)['nodes']:
    if r['name']==step:
        d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d); c=d.get('code')
        try: c=base64.b64decode(c).decode()
        except Exception: pass
        print(c); break
