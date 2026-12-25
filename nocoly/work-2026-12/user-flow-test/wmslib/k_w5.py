import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/wmslib')
from k_w import *
from fixlib import _fn,_wf
import k_look as K
MAIN='6b10cb2537de72479dc8ce27'
src={r['name']:K.det(MAIN,r['id'],r['type']) for r in _fn.summarize_flow_nodes(_fn.get_nodes(s,MAIN),MAIN)['nodes'] if r['name'] in('What still comes in','On hand, every internal location')}
stc=[c for c in src['What still comes in']['filters'][0]['conditions'][0] if c['filedValue']=='Status']
cat=[c for c in src['On hand, every internal location']['filters'][0]['conditions'][0] if c['filedValue']=='Location Category']
print([(c['conditionId'],[v['value'] for v in c['conditionValues']]) for c in stc+cat])
f=Flow(F['sub'],'MRP-B13','wms')
try:
    def mv(d):
        n=f.id('Moves it ever had of its own') if any(r['name']=='Moves it ever had of its own' for r in f.rows) else f.id('Its own moves still to come'); cs=d['filters'][0]['conditions'][0]; del cs[1:]
        for c in stc: x=copy.deepcopy(c); x.update(nodeId=n,nodeName='Its own moves still to come'); cs.append(x)
        d['name']='Its own moves still to come'
    f.set('Moves it ever had of its own',mv)
    oh=[c['controlId'] for c in Sheet('Stock').controls if c['controlName']=='On Hand'][0]
    def sl(d):
        n=f.id('Stock lines it ever had of its own'); nm='Its own stock lines that hold goods'; cs=d['filters'][0]['conditions'][0]; del cs[1:]
        for c in cat: x=copy.deepcopy(c); x.update(nodeId=n,nodeName=nm); cs.append(x)
        cs.append(cond(n,nm,18,'107',oh,'On Hand',6,'10',[{'value':'0'}])); d['name']=nm
    f.set('Stock lines it ever had of its own',sl)
    f.set('Had it any of its own?' if 0 else 'Never: it counts nothing now',{'name':'No: it counts nothing now'})
    for r in f.rows:
        if r['type']==FORMULA: print(r['name'],[(c['filedValue'],c['conditionId'],[v.get('value') or v.get('controlName') for v in c['conditionValues']],c.get('ignoreEmpty')) for c in f.det[r['id']]['filters'][0]['conditions'][0]])
        if r['name'].startswith('No: it'): print([(c['nodeName'],c['conditionId'],[v['value'] for v in c['conditionValues']]) for c in f.det[r['id']]['conditions'][0]])
    f.publish(['Its own moves','Its own stock','No: it counts','Moves it ever','Stock lines it ever','Never'],'a set that becomes an ordinary product counts nothing when it has no stock of its own')
except BaseException as e: print('ERR',str(e)[:600]); f.drop()
