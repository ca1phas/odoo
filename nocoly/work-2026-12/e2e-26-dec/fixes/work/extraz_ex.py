import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
w='6b2a8249fde3866cd83c51d5'; raw=_fn.get_nodes(s,w); m=(raw.get('data') or raw)['flowNodeMap']
for i,n in m.items():
    if n['typeId'] in (13,14):
        d=_fn.get_node_detail(s,w,i,n['typeId']); d=d.get('data',d)
        if n['typeId']==13 and n.get('appId')=='6b253092ee32e0febcedc01a': print('MANY',i,n['name'],{k:(json.dumps(v)[:300]) for k,v in d.items() if k in('actionId','sorts','numberFieldValue','fields','execute','executeType','filters','selectNodeId','isException','unique','random','number')})
        if n['typeId']==14 and n['name'] and len(str(d.get('code')))>50:
            c=d.get('code') or ''
            try: c=base64.b64decode(c).decode()
            except Exception: pass
            print('CODE',n['name'],[(x['name'],x['value']) for x in d['inputDatas']][:9]); print(c[:900])
