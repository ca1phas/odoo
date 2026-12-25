from fixlib import *
import fixlib
fn=fixlib._fn; pid=open('r5_g10.id').read().strip(); a,b=int(sys.argv[1]),int(sys.argv[2])
R=fn.summarize_flow_nodes(fn.get_nodes(s,pid),pid)['nodes']; g=[r for r in R if r['type']==13][0]
d=fn.get_node_detail(s,pid,g['id'],13); d=fixlib._clean(d.get('data',d)); c=d['filters'][0]['conditions'][0]
c[0]['filedTypeId']=a; c[1]['filedTypeId']=b
if len(sys.argv)>3: d['filters'][0]['conditions'][0]=[c[int(i)] for i in sys.argv[3]]
fn.save_node(s,pid,g['id'],13,{k:v for k,v in d.items() if k!='name'},name=g['name'])
x=fn.get_node_detail(s,pid,g['id'],13); x=x.get('data',x); print([[(c['filedValue'],c['filedTypeId'],c['conditionId']) for c in b] for b in x['filters'][0]['conditions']])
