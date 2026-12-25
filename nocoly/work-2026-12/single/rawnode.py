import sys,json,re
sys.argv=['wf.py','6b253995becccd95cfad142d']
src=open('/tmp/claude-0/s/904649822862/scratchpad/uat/wf.py').read()
import os; os.chdir('/tmp/claude-0/s/904649822862/scratchpad/uat')
__file__='/tmp/claude-0/s/904649822862/scratchpad/uat/wf.py'
exec(compile(src.split('\nfor w in sel:')[0],'wf','exec'))
w=sel[0]; rows=fn.summarize_flow_nodes(fn.get_nodes(s,w['id']),w['id'])['nodes']
r=[r for r in rows if r['name']=='Operations waiting for this product'][0]
d=fn.get_node_detail(s,w['id'],r['id'],r['type']); d=d.get('data',d)
print({k:v for k,v in d.items() if re.search('sort|number',k,re.I)})
