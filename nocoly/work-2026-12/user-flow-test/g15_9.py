from fixlib import *
from fixlib import _fn,_clean
def sh(p,names):
    raw=_fn.summarize_flow_nodes(_fn.get_nodes(s,p),p)['nodes']
    for r in raw:
        if any(n in r['name'] for n in names):
            d=_fn.get_node_detail(s,p,r['id'],r['type']); d=_clean(d.get('data',d)); print('##',r['name'],r['id'],r['type'])
            def lean(o):
                if isinstance(o,dict): return {k:lean(v) for k,v in o.items() if v not in(None,'',[],{},False) and k not in('advancedSetting','desc','fieldName','nodeName')}
                if isinstance(o,list): return [lean(x) for x in o]
                return o
            print(json.dumps(lean(d),ensure_ascii=False)[:1500])
sh('6b2ad3e9fde3866cd880e457',['When it is','Its customer','Work out'])
sh('6b2abd6cffa867db918b6045',['team','Team'])
sh('6b2b2558ffa867db91e275e9',['made by hand','Wait for'])
i=Sheet('Invoices'); print([(c['controlName'],c['controlId'],c['enumDefault'],c.get('sourceControlId')) for c in i.controls if c['type']==29 and c['dataSource']==i.id])
