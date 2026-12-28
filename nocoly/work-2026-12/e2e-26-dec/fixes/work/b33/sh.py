import sys, json, re, base64
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
import concurrent.futures as cf, time
from hap_cli.core.session import Session
from hap_cli.core import flow_node as fn
s=Session.load('nocoly')
OP={'1':'contains?','2':'eq?','7':'empty','8':'empty','9':'is','10':'is not','29':'checked','30':'unchecked'}
def val(v):
    if v.get('nodeName') or v.get('controlId'): return f"<{v.get('nodeName','')}.{v.get('controlName') or v.get('controlId')}>"
    x=v.get('value'); 
    return (x.get('value') if isinstance(x,dict) else str(x))
def cond(cc): return ' || '.join(' && '.join(f"{c.get('filedValue')}{'('+c['nodeName']+')' if c.get('nodeName') and 0 else ''} #{c.get('conditionId')} {','.join(str(val(v)) for v in c.get('conditionValues') or [])}" + (f" [of {c.get('nodeName')}]" if c.get('_b') else '') for c in g) for g in cc or [])
def filt(ff): return ' ;; '.join(cond(f.get('conditions')) for f in ff or [])
def show(w, code=False):
    raw=fn.get_nodes(s,w); rows=[r for r in fn.summarize_flow_nodes(raw,w)['nodes'] if not r.get('detached')]
    def one(r):
        for k in range(4):
            try:
                d=fn.get_node_detail(s,w,r['id'],r['type']); return r['id'],d.get('data',d)
            except Exception as e: time.sleep(.5*(k+1))
        return r['id'],{}
    with cf.ThreadPoolExecutor(6) as ex: det=dict(ex.map(one,rows))
    for r in rows:
        d=det[r['id']] or {}; o=[]
        if r['type']==0: o.append(f"on={d.get('triggerId')} fields={d.get('assignFieldIds')} IF {cond(d.get('operateCondition'))}")
        if d.get('conditions'): o.append('COND '+cond(d['conditions']))
        if d.get('filters'): o.append('FILTER '+filt(d['filters']))
        if d.get('sorts'): o.append('SORT '+json.dumps([(x.get('controlName') or x.get('controlId'),x.get('isAsc')) for x in d['sorts']],ensure_ascii=False))
        nv=d.get('numberFieldValue'); nv=(nv.get('fieldValue') or nv.get('fieldNodeName')) if isinstance(nv,dict) else nv
        if nv: o.append(f"N={nv}")
        if r['type'] in(7,13,6): o.append(f"exec={d.get('executeType')} ws={d.get('appId')} sel={d.get('selectNodeName') or d.get('selectNodeId')}")
        if d.get('fields') and r['type'] in (6,13,7,16): o.append('SET '+'; '.join(f"{f.get('fieldName') or f.get('fieldId')}={('<'+f['nodeName']+'.'+str(f.get('fieldValueName'))+'>') if f.get('nodeName') else json.dumps(f.get('fieldValue'),ensure_ascii=False)}" for f in d['fields']))
        if r['type']==16: o.append(f"SUB {d.get('subProcessId')} «{d.get('subProcessName')}» executeType={d.get('executeType')} wait={d.get('nextExecute')} sel={d.get('selectNodeName') or d.get('selectNodeId')}")
        if r['type']==12: o.append('DELAY '+' '.join(k[:3]+'='+str((d.get(k) or {}).get('fieldValue')) for k in ('hourFieldValue','minuteFieldValue','secondFieldValue') if (d.get(k) or {}).get('fieldValue')))
        if r['type'] in (9,14) and code:
            c=d.get('code') or d.get('formulaValue') or ''
            try: c=base64.b64decode(c).decode()
            except Exception: pass
            o.append('IN '+'; '.join(f"{x.get('name')}={x.get('value')}" for x in (d.get('inputDatas') or []))[:600]); o.append('CODE '+c)
        if r['type']==9 and not code: o.append('F '+str(d.get('formulaValue'))[:300])
        print('  '*r['depth']+f"- {r['name']} ({r['type_name']} {r.get('action') or ''}) {r['id'][-6:]} | "+' | '.join(o))
if __name__=='__main__':
    code='--code' in sys.argv
    for w in [a for a in sys.argv[1:] if not a.startswith('--')]: print('=====',w); show(w,code)
