import json,concurrent.futures as cf,sys
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
W=[w for w in json.load(open('snap/wfindex.json')) if w['module']==(sys.argv[1] if len(sys.argv)>1 else 'wms') and w['on']]
s=Session.load('nocoly')
def one(w):
    try:
        st=fn.get_nodes(s,w['id']); rows=[r for r in fn.summarize_flow_nodes(st,w['id'])['nodes'] if not r.get('detached')]
    except Exception as e: return [(w,None,str(e)[:100])]
    out=[]
    for r in rows:
        if r['type_name'] in ('NOTICE','EMAIL','MESSAGE','SMS','WEBHOOK','PUSH','PRINT','TEMPLATE') or 'MAIL' in r['type_name'].upper():
            try: d=fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d)
            except Exception as e: d={'err':str(e)[:80]}
            out.append((w,r,d))
    return out
with cf.ThreadPoolExecutor(12) as ex: res=[x for y in ex.map(one,W) for x in y]
json.dump([(w['ws'],w['name'],r and r['name'],r and r['type_name'],d) for w,r,d in res],open('wms_notices.json','w'),ensure_ascii=False)
for w,r,d in res:
    if r is None: print('ERR',w['name'],d); continue
    acc=[f"{a.get('type')}:{a.get('entityName') or ''}/{a.get('roleName') or a.get('fullName') or a.get('entityId') or ''}" for a in (d.get('accounts') or [])]
    print(f"{w['ws']} › {w['name']} | {r['type_name']} {r['name']} | {acc} | {str(d.get('sendContent') or d.get('title') or '')[:110]}")
