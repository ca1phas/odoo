import sys; sys.path.insert(0,'.')
from fixlib import *
from hap_cli.core import flow_node as _fn, workflow as _wf
OL=ws_id('Order Lines'); O=ws_id('Orders'); ST='6ab0a847e54d2a34fa4e7b96'; QT='e43e8565-506a-47c9-9883-29aabeded2c0'
wid=open('work-sales/dpwf.id').read()
try: _fn.delete_node(s,wid,'6b2df470fde3866cd8a7abca')
except Exception as e: print('leftover',str(e)[:100])
f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=wid,'SALES-B5','sales',set(),set(); f._read(); f.show()
st='6b2df453e4b29d3f7dc5ad50'
if 'Its order' not in [r['name'] for r in f.rows]:
    src='6b2abd5ee4b29d3f7db429d1'; sid=[n for n in _fn.summarize_flow_nodes(_fn.get_nodes(s,src),src)['nodes'] if n['name']=='Its order'][0]['id']
    c=_fn.get_node_detail(s,src,sid,7); c=c.get('data',c)
    nid=f.add(st,SEARCH,'Its order',action='406',ws=O)
    t=json.dumps(c['filters']).replace(sid,nid).replace('6b2abd5ee4b29d3f7db429d5',st).replace('A line of an order is made','Trigger by worksheet')
    f.set(nid,{'filters':json.loads(t),'executeType':2})
if 'Is it still a quotation?' not in [r['name'] for r in f.rows]: f.add('Its order',BRANCH,'Is it still a quotation?')
f.show()
