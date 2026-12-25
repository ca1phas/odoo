"""Which steps of live workflows write Cost (fields) or read it (value refs), read-only"""
import json,sys,concurrent.futures as cf
sys.path.insert(0,'.')
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly'); W=[w for w in json.load(open('snap/wfindex.json')) if w['on']]
T={'6aa90c69f363582dd37a6229':'Cost','6b17923ca62994a5e39828b7':'TotalValue','6b18eae07b41a95eb7215885':'StockValue','6b17923ca62994a5e39828b8':'Logged'}
def one(w):
    out=[]
    try: rows=fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']
    except Exception as e: return w,['ERR']
    for r in rows:
        try: d=fn.get_node_detail(s,w['id'],r['id'],r['type'])
        except Exception: continue
        d=d.get('data',d) if isinstance(d,dict) else {}
        for t,n in T.items():
            wr=any(f.get('fieldId')==t and (f.get('fieldValue') or f.get('fieldValueId') or f.get('isClear')) for f in (d.get('fields') or []) if isinstance(f,dict))
            rd=any(t in str(f.get('fieldValueId') or '')+str(f.get('fieldValue') or '') for f in (d.get('fields') or []) if isinstance(f,dict)) or any(t in str(f.get('value')) for f in (d.get('inputDatas') or [])) or t in str(d.get('formulaValue') or '')+str(d.get('reportControlId') or '')
            co=t in json.dumps([[ (c.get('filedId'),c.get('conditionValues')) for g in (x or []) for c in (g if isinstance(g,list) else [g])] for x in (d.get('conditions') or [])]+[d.get('filters')] , default=str) and False
            if wr or rd: out.append(f"{r['name']}[{n} {'W' if wr else ''}{'R' if rd else ''}]")
    return w,out
with cf.ThreadPoolExecutor(16) as ex:
    for w,h in ex.map(one,W):
        if h: print(w['id'],w['ws'],'›',w['name'][:70],w['owner'][:8],h[:6],flush=True)
