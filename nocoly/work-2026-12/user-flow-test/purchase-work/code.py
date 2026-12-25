import json,sys,os,base64,re
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
names={}
for f in os.listdir(f'{R}/snap/ws'):
    for c in json.load(open(f'{R}/snap/ws/{f}'))['info']['template']['controls']: names[c['controlId']]=c['controlName']
s=Session.load('nocoly')
for wid in sys.argv[1].split(','):
    st=fn.get_nodes(s,wid); rows=fn.summarize_flow_nodes(st,wid)['nodes']
    nn={r['id']:r['name'] for r in rows}
    for r in rows:
        if r['type_name'] not in ('CODE',): continue
        d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
        code=d.get('code') or ''
        try: code=base64.b64decode(code).decode()
        except Exception: pass
        print('=== CODE',r['name'])
        for i in d.get('inputDatas') or []:
            v=str(i.get('value'))
            v=re.sub(r'\$([0-9a-f]{24})-([0-9a-zA-Z_]+)\$',lambda m:f"<{nn.get(m[1],m[1])}·{names.get(m[2],m[2])}>",v)
            print('   in',i.get('name'),'=',v[:160])
        print(code)
