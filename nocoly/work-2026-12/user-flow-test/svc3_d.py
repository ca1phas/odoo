import sys, fixlib
from fixlib import *
from hap_cli.core import flow_node as fn
def nodes(W): return fn.summarize_flow_nodes(fn.get_nodes(s,W),W)['nodes']
def det(W,r): d=fn.get_node_detail(s,W,r['id'],r['type']); return d.get('data',d)
if __name__=='__main__':
    W=sys.argv[1]
    for r in nodes(W):
        if r['name'] in sys.argv[2:]:
            d=det(W,r); print('##',r['name'],r['id'])
            for x in d.get('fields') or []:
                if x.get('fieldValue') or x.get('fieldValueId') or x.get('isClear') or x.get('nodeName'): print('  ',x.get('fieldId')[-4:],x.get('alias'),'=',str(x.get('fieldValue') or '')[:70],x.get('fieldValueName') or '','<',x.get('nodeName') or '',x.get('isClear') or '')
            if d.get('conditions') or d.get('operateCondition'): print(json.dumps(d.get('conditions') or d.get('operateCondition'),ensure_ascii=False)[:900], d.get('triggerId'), d.get('assignFieldIds'))
