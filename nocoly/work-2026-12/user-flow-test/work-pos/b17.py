import sys; sys.path.insert(0,'.')
from fixlib import *
f=Flow('6b175b917550ca82e60bd924','POS-B17','pos')
try:
    P=Flow.__new__(Flow)
    src=None
    from hap_cli.core import flow_node as fn
    rid=[i for i in json.load(open('snap/wfindex.json')) if i['name']=='POS Sub - Record what a method took'][0]['id']
    rows=fn.summarize_flow_nodes(fn.get_nodes(s,rid),rid)['nodes']; n=[r for r in rows if r['name'].endswith('method for money in')][0]
    m=fn.get_node_detail(s,rid,n['id'],n['type']); m=m.get('data',m)
    # which journal is asked: here the step The method's journal
    J=f.id("The method's journal"); ks=f.d('The shop\'s cash method')
    flt=copy.deepcopy(m['filters']); cv=flt[0]['conditions'][0][0]['conditionValues'][0]; print('was',json.dumps(cv)[:400]); print('like',json.dumps(ks['filters'][0]['conditions'][0][1]['conditionValues'][0])[:400])
    print(json.dumps(m['filters'][0]['conditions'][0][1])[:900])
    pm=Sheet('Payment Method Lines','x','pos'); print([(c['controlId'],c['controlName'],c.get('dataSource')) for c in pm.controls if c['type']==29])
    ss=Sheet('Sessions','x','pos'); print([(c['controlId'],c['controlName'],c.get('options') and [(o['key'],o['value']) for o in c['options']]) for c in ss.controls if c['controlName'] in('Status','POS Configuration')])
finally: f.drop()
