"""salesr lane: read-only helpers.  tree(wid) prints the steps, det(wid, step) one step's settings (heavy keys left out)"""
import json, sys, time, base64, concurrent.futures as cf
from fixlib import s, _fn, _wf, _ws, APP, HEAVY, _clean, wf_info, ws_id, CODE, START
def read(wid):
    raw = _fn.get_nodes(s, wid); rows = [r for r in _fn.summarize_flow_nodes(raw, wid)['nodes'] if not r.get('detached')]
    def one(r):
        for k in range(4):
            try:
                d = _fn.get_node_detail(s, wid, r['id'], r['type']); d = d.get('data', d) if isinstance(d, dict) else d; return r['id'], _clean(d if isinstance(d, dict) else {})
            except Exception as e: err = e; time.sleep(.5*(k+1))
        return r['id'], {'error': str(err)}
    with cf.ThreadPoolExecutor(6) as ex: det = dict(ex.map(one, rows))
    o = dict(info=wf_info(wid), rows=rows, det=det); json.dump(o, open(f'/tmp/claude-0/s/540252497051/scratchpad/uft/night/salesr-{wid}.json','w'), ensure_ascii=False); return o
def short(v, n=170):
    t = json.dumps(v, ensure_ascii=False) if not isinstance(v, str) else v
    return t if len(t) <= n else t[:n] + '…'
def tree(wid, notes=True):
    o = read(wid); i = o['info']; print(i['name'], '|', 'on' if i['on'] else 'OFF', '| status', i['status'], '|', i['last'], i['by'], '|', i['version'])
    for r in o['rows']: print('  '*r['depth'] + f"- {r['name']} ({r['type_name']}{' '+str(r['action']) if r.get('action') else ''}) {r['id']}")
    return o
def cond(c):
    """conditions in short"""
    out = []
    for g in c or []:
        grp = g if isinstance(g, list) else [g]; a = []
        for x in grp:
            for y in (x if isinstance(x, list) else [x]):
                if isinstance(y, dict): a.append(f"[{y.get('nodeName') or ''}].{y.get('filedValue') or y.get('filedId')} <{y.get('conditionId')}> " + short([ (v.get('value') if isinstance(v.get('value'), (str, int, type(None))) else (v.get('value') or {}).get('value') if isinstance(v.get('value'), dict) else v.get('value')) or (v.get('nodeName','')+'.'+str(v.get('controlName') or v.get('controlId'))) for v in (y.get('conditionValues') or []) if isinstance(v, dict)], 110))
                else: a.append(str(y)[:80])
        out.append(' AND '.join(a))
    return ' OR '.join(f'({x})' for x in out)
