from fixlib import *
from fixlib import _fn
from wms_codetest import resume
W='6ac5be1dacc2cad9b036c5d4'
f=resume('purchase-work/b11.pkl',W,'MRP-B11')
op,a,b,c,e=json.load(open('purchase-work/b11.ids'))
mv,tr,mo='6ac3228d6f62fbbb4fe6e613','6ac303825e337edf2bf1b7b4','6b200bba6833155b66a63a2e'
f.set(op,{'appId':mv,'appType':1})
def rel(n,src,ws,fld): f.set(n,{'appId':ws,'appType':1,'selectNodeId':src,'fields':[{'fieldId':fld,'type':29,'enumDefault':1,'notEmptyActionField':True}],'executeType':2})
rel(a,op,mv,'6ac327555e337edf2bf1bf5c'); rel(b,a,tr,'6ac313b75e337edf2bf1ba17'); rel(c,op,mv,'6b200bc17b41a95eb722be58'); rel(e,c,mo,'6b2b5d634c38d63d3e808687')
for i in [op,a,b,c,e]:
    d=_fn.get_node_detail(s,W,i,f.nodes[i]['type']); d=d.get('data',d)
    print(f.nodes[i]['name'],'|',{k:d.get(k) for k in('appId','selectNodeId','actionId','executeType')},[x['fieldId'] for x in d.get('fields',[])],(d.get('selectNodeObj') or {}).get('appId'),len(d.get('filters') or []))
