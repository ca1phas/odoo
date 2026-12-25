from fixlib import *
import json
from hap_cli.core import flow_node as fn
def det(wid,name):
    for r in fn.summarize_flow_nodes(fn.get_nodes(s,wid),wid)['nodes']:
        if r['name']==name: return fn.get_node_detail(s,wid,r['id'],r['type'])
a=det('6ac5afb6acc2cad9b0351645','This move (to plan its lines)')
extra=[c for c in a['filters'][0]['conditions'][0] if c['filedId']!='rowid']
print(len(extra),[ (c['filedValue'],c['conditionId']) for c in extra])
# who calls the planner itself
p=fn.get_nodes(s,'6b0f81ded8ba16a402f3b622')
for r in fn.summarize_flow_nodes(p,'6b0f81ded8ba16a402f3b622')['nodes']:
    if r['type']==0:
        d=fn.get_node_detail(s,'6b0f81ded8ba16a402f3b622',r['id'],0); print('planner callers',[(x['processName'],[n['name'] for n in x['flowNodes']]) for x in d.get('processList',[])])
f=Flow('6ac62902f43c1c6efbfc47c3','SALES-B8','wms')
try:
    d0=f.d('This move (to plan its lines)'); own=d0['filters'][0]['conditions'][0][0]
    print('own node',own.get('nodeId'),'src node',[c.get('nodeId') for c in extra])
    def ch(d):
        for c in extra:
            c=copy.deepcopy(c)
            for k in ('nodeId','nodeName'):
                if k in own: c[k]=own[k]
            d['filters'][0]['conditions'][0].append(c)
    f.set('This move (to plan its lines)',ch); f.diff()
    f.publish(['This move (to plan its lines)'],'An operation that is cancelled or done is not reserved again after a new line is added')
except Exception as e:
    print('ERR',repr(e)[:600]); f.drop()
