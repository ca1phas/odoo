from fixlib import *
from fixlib import _fn,_wf,_clean
pid=open('g15.id').read().strip()
def lean(o):
    if isinstance(o,dict): return {k:lean(v) for k,v in o.items() if v not in(None,'',[],{},False) and k not in('advancedSetting','desc','fieldName','nodeName')}
    if isinstance(o,list): return [lean(x) for x in o]
    return o
def dump(p):
    for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,p),p)['nodes']:
        d=_fn.get_node_detail(s,p,r['id'],r['type']); d=_clean(d.get('data',d)); print('-',r['name'],r['id'],r['type'],json.dumps({k:v for k,v in d.items() if k in('filters','fields','selectNodeId','actionId','formulaValue','reportControlId','reportType','number','nullZero','subProcessId','executeType','executeTime','repeatType','interval','frequency','input','inputDatas','outputs','triggerId','assignFieldIds','operateCondition','executeAll','nextExecute')},ensure_ascii=False)[:int(sys.argv[2]) if len(sys.argv)>2 else 1700])
        if d.get('subProcessId'): print('SUB',d['subProcessId'])
dump(sys.argv[1] if len(sys.argv)>1 and sys.argv[1]!='-' else pid)
