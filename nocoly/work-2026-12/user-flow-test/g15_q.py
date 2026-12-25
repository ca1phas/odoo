from fixlib import *
src=open('r5_new.py').read(); exec(src.split("LANE='service'")[1]); from fixlib import _fn,_wf
LANE='crm'; f=mk(open('g15b.id').read().strip(),'CRM-G15'); f.added=set(f.nodes); T='6aad0f727d58b0f4493141c4'
st=[i for i,x in f.nodes.items() if x['type']==START][0]; _fn.update_node_name(s,f.wid,st,'A customer document is made or changed')
for n in('Its sales order','A team they are a member of','A team they lead','The first sales team','The document as it stands now','6b2e3159e4b29d3f7deed3da','Its team'):
    d=f.d(n); print(n,'executeType',d.get('executeType'))
    if n in('6b2e3159e4b29d3f7deed3da','Its team') and d.get('executeType')!=2: f.set(n,{'executeType':2})
if 'Add up what the team invoiced' not in [r['name'] for r in f.rows]:
    t=f.id('Its team'); g=f.add(t,SUB,'Add up what the team invoiced',ws=T); f.set(g,{'appId':T,'appType':1,'selectNodeId':t,'executeType':3,'subProcessId':'6b2e308de4b29d3f7deeb984','subProcessName':'CRM Sub - What a sales team invoiced this month','nextExecute':False,'executeAllCount':50000})
f._read(); finish(f,'new workflow: the sales team of a customer document and what the team invoiced this month')
