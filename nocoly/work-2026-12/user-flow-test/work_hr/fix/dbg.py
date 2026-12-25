import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
import hap_cli.core.flow_node as _fn
wid='6b2a8315f628c04aa39e5d82'
nid=[r['id'] for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,'6b202d0aa7d279fdd1bf5188'),'6b202d0aa7d279fdd1bf5188')['nodes']]
f=Flow('6b202d0aa7d279fdd1bf5188','HR-B9','hr')
try:
    cn=f.add("This version's day number",CODE,'x',None,action='102')
    from collections import Counter
    print(Counter(_fn.test_code(s,f.wid,cn,"output={a:JSON.stringify(input)}",[dict(name='all',value='2026-12-01/2027-11-30|/|9850')],'102')['data']['controls'][0]['value'] for k in range(30)))
finally: f.drop()
