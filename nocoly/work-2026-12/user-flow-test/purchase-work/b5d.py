import sys
sys.path.insert(0,'.')
import fixlib as F
from fixlib import *
NEW=open('purchase-work/b5.id').read().strip(); MARK='6b2a9df4becccd95cf801147'
f=Flow(MARK,'PURCHASE-B5','purchase')
try:
    st=f.rows[0]['id']; cond=json.loads(json.dumps(f.d(st)['operateCondition']))
    rn=F._fn.summarize_flow_nodes(F._fn.get_nodes(s,NEW),NEW)['nodes']; t1=rn[0]['id']
    c=json.loads(json.dumps(cond).replace(st,t1).replace('A line is added or changed','A price or a discount is changed'))
    F._fn.save_node(s,NEW,t1,0,dict(returns=[],appId='6b1fa8ada62994a5e39a2c66',appType=1,triggerId='4',assignFieldIds=['6b1fa8ae6833155b66a62621','6b1fa8ae6833155b66a62622'],operateCondition=c),name='A price or a discount is changed')
    d=F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,NEW,t1,0))); print(d.get('triggerId'),d.get('assignFieldIds'),json.dumps(d.get('operateCondition'))[:300])
    r=F._wf.publish(s,NEW,True); print(r.get('isPublish'), wf_info(NEW))
    change_log(kind='workflow',id=NEW,name=wf_info(NEW)['name'],finding='PURCHASE-B5',lane='purchase',what='new workflow: a new price or discount writes only the price of the operations still open',before='')
    f.set(st,lambda d:d.update(assignFieldIds=[x for x in d['assignFieldIds'] if x not in ('6b1fa8ae6833155b66a62621','6b1fa8ae6833155b66a62622')]))
    f.publish(['A line is added or changed'],'no longer starts on Unit Price and Discount: a price does not ask for goods')
except Exception as e:
    print('ERR',e); f.drop()
