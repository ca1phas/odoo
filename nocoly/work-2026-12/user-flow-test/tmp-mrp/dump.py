import sys,re,json; sys.path.insert(0,'tmp-mrp'); from rl import *
from fixlib import _fn,_ws,_wf
_clean2=lambda d:{k:v for k,v in d.items() if k not in ('flowNodeMap','controls')}
W=json.load(open('snap/wfindex.json')); print(W[0])
live={}
WS={'Manufacturing Orders','BoM Lines','Manufacturing Components','Work Orders','Unbuild Orders','Bills of Materials','Operations','Work Centers','Work Center Time','Operation Deck','Bill Overview Lines'}
sel=[w for w in W if w['ws'] in WS or re.search(r'anufactur|ork order|nbuild|\bbill of|kit|omponent',w['name'])]
print(len(sel))
def one(w):
    try:
        rows=_fn.summarize_flow_nodes(_fn.get_nodes(s,w['id']),w['id'])['nodes']; out=[]
        for r in [x for x in rows if not x.get('detached')]:
            try: d=_fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d)
            except Exception as e: d={'err':str(e)[:80]}
            d=_clean2(d) if isinstance(d,dict) else {}
            if d.get('code'):
                try:d['code']=base64.b64decode(d['code']).decode()
                except Exception: pass
            out.append(dict(name=r['name'],id=r['id'],type=r['type'],action=r.get('action'),depth=r.get('depth',0),d=d))
        return w['id'],dict(name=w['name'],ws=w['ws'],on=w['on'],nodes=out)
    except Exception as e: return w['id'],dict(name=w['name'],ws=w['ws'],on=w['on'],nodes=[],err=repr(e)[:300])
with cf.ThreadPoolExecutor(10) as ex: live=dict(ex.map(one,sel))
json.dump(live,open('tmp-mrp/live.json','w'),ensure_ascii=False); print(sum(1 for v in live.values() if v.get('err')),'errors')
