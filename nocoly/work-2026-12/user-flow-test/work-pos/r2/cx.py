"""python3 work-pos/r2/cx.py <wf id> [word]  conditions and writes of a workflow, short"""
import sys,json,re,subprocess
sys.path.insert(0,'.')
from fixlib import _wf,_fn,s
wid=sys.argv[1]; word=sys.argv[2] if len(sys.argv)>2 else ''
def v(c):
    out=[]
    for x in c.get('conditionValues') or []:
        if x.get('controlId'): out.append((x.get('nodeName') or '')+'.'+(x.get('controlName') or x['controlId']))
        else:
            q=x.get('value'); out.append(q.get('value') if isinstance(q,dict) else str(q))
    return '|'.join(map(str,out))
def cond(cc):
    return ' OR '.join('('+' & '.join(f"{(c.get('nodeName') or '')[:25]}.{re.sub('«.*','',str(c.get('filedValue')))} [{c.get('filedTypeId')}]#{c.get('conditionId')} {v(c)}" for c in g)+')' for g in cc)
def deep(o,k):
    r=[]
    if isinstance(o,dict):
        for a,b in o.items():
            if a==k and b: r.append(b)
            else: r+=deep(b,k)
    elif isinstance(o,list):
        for b in o: r+=deep(b,k)
    return r
for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,wid),wid)['nodes']:
    d=_fn.get_node_detail(s,wid,r['id'],r['type'])
    if word and word.lower() not in r['name'].lower(): continue
    print('##',r['id'],r['type'],r.get('actionId'),r['name'],'<-',d.get('selectNodeName') or '')
    for k in ('operateCondition','conditions'):
        for c in deep(d,k):
            try: print('   ',k,cond(c))
            except Exception as e: print('   ',k,json.dumps(c,ensure_ascii=False)[:300])
    fs=[]
    for f in d.get('fields') or []:
        val=f.get('fieldValue') or ((f.get('nodeName') or '')+'.'+str(f.get('fieldValueName') or f.get('fieldValueId') or '') if f.get('nodeId') or f.get('fieldValueId') else '')
        if val: fs.append(f"{f.get('fieldName') or f.get('fieldId')}={str(val)[:120]}")
    if fs: print('    WRITE',' ; '.join(fs))
    if d.get('inputDatas'): print('    IN',[(i['name'],i['value'][-60:]) for i in d['inputDatas']])
    if d.get('formulaValue'): print('    F',d['formulaValue'])
