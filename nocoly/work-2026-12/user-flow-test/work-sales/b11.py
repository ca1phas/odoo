import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn
src='6b2ba7dabecccd95cf4b936b'; N={x['name']:x for x in _fn.summarize_flow_nodes(_fn.get_nodes(s,src),src)['nodes']}
g=lambda n:(lambda d:d.get('data',d))(_fn.get_node_detail(s,src,N[n]['id'],N[n]['type']))
sp,su=g('The product'),g('It is to be counted again'); PV='6aa90c161204328eb1af1b82'
f=Flow('6b10b5c0406cffbe8a9f5ec7','MASTER-B11','sales')
try:
    st=next(r for r in f.rows if r['type']==START); nid=f.add('Ask for its deliveries to be checked',SEARCH,'Its product',action='406',ws=PV)
    t=json.dumps(sp['filters']).replace(N['The product']['id'],nid).replace('6b2ba7dabecccd95cf4b936d',st['id']).replace('"actionId": "400"','"actionId": ""').replace('Subprocess',st['name'])
    f.set(nid,{'appId':PV,'appType':1,'filters':json.loads(t),'executeType':2})
    flds=json.loads(json.dumps([x for x in su['fields'] if x.get('fieldValue') or x.get('nodeId')]).replace('6b2ba7dabecccd95cf4b936d',st['id'])); print(flds)
    aid=f.add('Its product',ACTION,'What was sold of it is counted again',{'appId':PV,'appType':1,'selectNodeId':nid,'fields':flds},action='2',ws=PV)
    f.show(); print([ (x['fieldId'],x['fieldValue']) for x in f.d(aid)['fields'] if x.get('fieldValue')]); print(json.dumps(f.d(nid)['filters'])[:900])
    f.publish(['Its product','What was sold of it'],'a line added to or changed on a confirmed order has its product counted again')
except Exception: f.drop(); raise
