"""read-only: a workflow in short words.  python3 fixes/work/salesr_show.py <wid> ['word of a step name' …] [--code]      only live reads"""
import sys, json, re, base64, os
sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft')
from salesr_tools import *
OP = {'1':'is','2':'is not','3':'starts','4':'contains','5':'ends','6':'not contains','7':'HAS VALUE','8':'NO VALUE','9':'=','10':'!=','11':'<','12':'>','13':'<=','14':'>=','15':'between','17':'before','18':'after','20':'?20','29':'ticked','30':'not ticked','31':'not empty','32':'empty','33':'rel is','34':'rel not','37':'in','41':'after','42':'on/before','43':'contains one of','44':'not one of'}
def val(v):
    if not isinstance(v, dict): return str(v)[:60]
    x = v.get('value')
    if v.get('nodeName') or v.get('controlName') or v.get('controlId'): return f"[{v.get('nodeName') or ''}].{v.get('controlName') or v.get('controlId') or ''}" + (f"={x}" if x not in (None,'') and not isinstance(x,dict) else '')
    if isinstance(x, dict): return str(x.get('value') or x.get('key'))
    return repr(x)
def cnd(c):
    out = []
    for g in c or []:
        a = []
        for y in (g if isinstance(g, list) else [g]):
            for z in (y if isinstance(y, list) else [y]):
                if isinstance(z, dict): a.append(f"{'['+z['nodeName']+'].' if z.get('nodeName') else ''}{z.get('filedValue') or z.get('filedId')} {OP.get(str(z.get('conditionId')), z.get('conditionId'))} {', '.join(val(v) for v in z.get('conditionValues') or [])}{' (ignored when empty)' if z.get('ignoreEmpty') or z.get('isEmpty') else ''}".strip())
        out.append(' AND '.join(a))
    return ' OR '.join(f'({x})' if len(out) > 1 else x for x in out)
def filt(fs):
    return ' || '.join((cnd(f.get('conditions')) + (f"  <spliceType {f.get('spliceType')}>" if f.get('spliceType') not in (None, 1, 0) else '')) for f in fs or [])
_F = {}
def names(ws):
    if ws and ws not in _F:
        try: _F[ws] = {c['controlId']: c['controlName'] for c in (lambda r: r.get('data', r))(s.api_call('Worksheet','GetWorksheetControls',{'worksheetId':ws,'getRelationSearch':False,'resultType':3}))['controls']}
        except Exception: _F[ws] = {}
    return _F.get(ws) or {}
def step(r, d, code=False):
    p = '  '*r['depth']; o = [p + f"- {r['name'] or '(path)'} <{r['type_name']}{' '+str(r['action']) if r.get('action') else ''}> {r['id']}"]
    N = names(d.get('appId')) if d.get('fields') else {}
    for k in ('operateCondition','conditions'):
        if d.get(k): o.append(p + f'    if: {cnd(d[k])[:900]}')
    if d.get('filters'): o.append(p + f'    where: {filt(d["filters"])[:900]}')
    if d.get('sorts') and d['sorts'] not in ([], '[]'): o.append(p + '    sort: ' + ', '.join(f"{names(d.get('appId')).get(x['controlId'],x['controlId'])} {'up' if x.get('isAsc') else 'down'}" for x in d['sorts']))
    for f in d.get('fields') or []:
        v = 'CLEAR' if f.get('isClear') else (f.get('fieldValue') if f.get('fieldValue') not in (None,'') else None); src = f"[{f.get('nodeName') or ''}].{f.get('fieldValueName') or f.get('fieldValueId')}" if f.get('nodeId') or f.get('nodeName') else ''
        if v is None and not src: continue
        o.append(p + f"    set {N.get(f['fieldId'], f['fieldId'])} = {str(v)[:160] if v is not None else ''}{src}")
    for k in ('selectNodeName','subProcessName','executeType','content','sendContent','title','minuteFieldValue','secondFieldValue','numberFieldValue','errorMsg'):
        v = d.get(k)
        if isinstance(v, dict): v = v.get('fieldValue') or (v.get('fieldControlName') and f"[{v.get('fieldNodeName')}].{v.get('fieldControlName')}")
        if v not in (None, '', [], {}, 0): o.append(p + f'    {k}: {str(v)[:300]}')
    if d.get('inputDatas'): o.append(p + '    inputs: ' + '; '.join(f"{i['name']}={str(i.get('value'))[:80]}" for i in d['inputDatas']))
    if code and d.get('code'):
        try: c = base64.b64decode(d['code']).decode()
        except Exception: c = d['code']
        o.append('\n'.join(p + '    | ' + l for l in c.split('\n')))
    return '\n'.join(o)
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = read(a[0]); i = o['info']; print(i['name'], '|', 'on' if i['on'] else 'OFF', '| status', i['status'], '|', i['last'], i['by'], '|', i['version'])
    for r in o['rows']:
        if len(a) > 1 and not any(w.lower() in (r['name'] or '').lower() or w == r['id'] for w in a[1:]): continue
        print(step(r, o['det'][r['id']], '--code' in sys.argv))
