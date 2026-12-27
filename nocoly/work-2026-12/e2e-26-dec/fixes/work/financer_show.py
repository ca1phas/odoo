"""settings of named steps, short:  python3 fixes/work/financer_show.py <workflow id> "<step name or id>" …   (no names: the tree)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn
import fixlib
DROP=('desc','sourceControlType','enumDefault','nodeAppType','nodeTypeId','addType','alias','nodeAppId','sourceType','nodeActionId','iconColor','iconName','appType','nodeType','advancedSetting','sureNodeId','fieldValueType')
def slim(o):
    if isinstance(o,dict): return {k:slim(v) for k,v in o.items() if v not in (None,'',[],{},False) and k not in DROP}
    if isinstance(o,list): return [slim(x) for x in o if not (isinstance(x,dict) and x.get('notEmptyActionField') and not x.get('fieldValue'))]
    return o
def tree(wid):
    raw=_fn.get_nodes(s,wid); return [r for r in _fn.summarize_flow_nodes(raw,wid)['nodes'] if not r.get('detached')]
if __name__=='__main__':
    wid=sys.argv[1]; names=sys.argv[2:]; i=wf_info(wid); say(i['name'],'on' if i['on'] else 'OFF',i['status'],i['last'],i['by'],i['version'],i['start']); R=tree(wid)
    for r in R:
        if not names: say('  '*r['depth']+f"- {r['name']} ({r['type_name']} {r.get('action')}) {r['id']}")
        elif r['name'] in names or r['id'] in names:
            d=_fn.get_node_detail(s,wid,r['id'],r['type']); d=fixlib._clean(d.get('data',d))
            if d.get('code'):
                try: d['code']=base64.b64decode(d['code']).decode()
                except Exception: pass
            say('##',r['name'],r['type_name'],r.get('action'),r['id'],json.dumps(slim(d),ensure_ascii=False)[:2600])
