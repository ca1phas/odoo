from fixlib import *
import pickle
from fixlib import _fn
from wms_codetest import resume
W='6ac5be1dacc2cad9b036c5d4'
f=resume('purchase-work/b11.pkl',W,'MRP-B11')
ids=json.load(open('purchase-work/b11.ids'))
for i in ['6b2b5f0fe4b29d3f7d42f1ed','6b2b5f10e4b29d3f7d42f2e7']+ids:
    d=_fn.get_node_detail(s,W,i,f.nodes[i]['type']); d=d.get('data',d)
    print(f.nodes[i]['name'],'|',{k:d.get(k) for k in('appId','appName','selectNodeId','actionId','executeType')},[x['fieldId'] for x in d.get('fields',[])],[c['controlId'] for c in d.get('controls',[])][:3], (d.get('selectNodeObj') or {}).get('appId'))
