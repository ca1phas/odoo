"""read-only: python3 fixes/work/salesr_dump.py <wf> 'step name' [...]   one step's settings, short; code printed in full"""
import sys, json, base64
sys.path.insert(0,'.')
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
wid=sys.argv[1]; names=sys.argv[2:]
raw=fn.get_nodes(s,wid); rows=[r for r in fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
def short(o,d=0):
    if isinstance(o,dict):
        return {k:short(v,d+1) for k,v in o.items() if v not in (None,'',[],{},False,0) and k not in ('appList','controls','flowNodeList','flowNodeAppDtos','addControls','selectNodeObj','relationControls','flowNodeMap','formulaMap','template','smsRelationList','accountList','processList','filedControls','iconName','iconColor','appName','appTypeName','nodeTypeName','desc','advancedSetting')}
    if isinstance(o,list): return [short(x,d+1) for x in o]
    return o
for n in names:
    hit=[r for r in rows if r['id']==n or (r['name'] or '')==n] or [r for r in rows if n.lower() in (r['name'] or '').lower()]
    for r in hit:
        d=fn.get_node_detail(s,wid,r['id'],r['type']); d=d.get('data',d)
        code=d.pop('code',None) if isinstance(d,dict) else None
        print('###',r['name'],r['type_name'],r['id'])
        print(json.dumps(short(d),ensure_ascii=False)[:6000])
        if code and r['type']==14:
            try: code=base64.b64decode(code).decode()
            except Exception: pass
            print('--- code'); print(code)
