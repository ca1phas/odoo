import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as fn
P=sys.argv[1]; want=sys.argv[2].split('|') if len(sys.argv)>2 else None
rows=fn.summarize_flow_nodes(fn.get_nodes(s,P),P)['nodes']
nm={c['controlId']:c['controlName'] for n in('Journal Items','Invoices','Reconciliations','Payments') for c in Sheet(n).controls}; nm.update({r['id']:'['+r['name']+']' for r in rows})
rd=lambda t:re.sub(r'[0-9a-f]{24}',lambda m:nm.get(m.group(),m.group()),t)
DROP={'flowNodeAppDtos','addControls','options','controls','flowNodeList','appList','formulaMap','sourceControlType','processList','selectNodeObj','advancedSetting'}
def slim(o):
    if isinstance(o,dict): return {k:slim(v) for k,v in o.items() if k not in DROP and v not in(None,'',[],{},False,0)}
    if isinstance(o,list): return [slim(x) for x in o]
    return o
print([r['name'] for r in rows])
for r in rows:
    if want and r['name'] not in want: continue
    d=fn.get_node_detail(s,P,r['id'],r['type']); c=d.get('code')
    if c: 
        try: d['code']=base64.b64decode(c).decode()
        except Exception: pass
    x=slim(d); code=x.pop('code',None); print('##',r['name'],r['id'],r['type'],r.get('actionId')); print(rd(json.dumps({k:v for k,v in x.items() if k in('filters','fields','operateCondition','conditions','selectNodeId','executeType','subProcessId','processId','inputDatas','numberFieldValue','actionId','appId','sorts','isException')},ensure_ascii=False))[:2600]); 
    if code: print(rd(code)[:6000])
