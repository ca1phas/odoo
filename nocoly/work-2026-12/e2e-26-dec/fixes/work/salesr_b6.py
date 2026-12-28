"""E2E-SALES-B6: the message "A dropship product has no vendor" goes when the order is confirmed anew or cancelled.   confirm | cancel [pub]"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_lib import *
from fixlib import _clean, _fn
src=_fn.get_node_detail(s,'6b10ae657550ca82e6bcedd7','6b2cc685becccd95cf4aa82e',13); src=_clean(src.get('data',src)); O='6ab09897e43d174ab3752d7b'; NAME='The message about a missing vendor goes'
def step(f,after,start,startname):
    n=f.add(after,MANY,NAME,action='412',ws=O); c=copy.deepcopy(src); c.pop('name',None)
    for x in c['filters'][0]['conditions'][0]: x.update(nodeId=n,nodeName=NAME)
    a,b=c['filters'][0]['conditions'][0]; a['conditionValues'][0].update(nodeId=start,nodeName=startname); b['conditionValues'][0]['value']='has no vendor'; f.set(n,c)
    d=f.d(n); print(json.dumps([[ (x['filedValue'],x['conditionId'],[(v.get('nodeName'),v.get('controlName'),v.get('value')) for v in x['conditionValues']]) for x in g] for g in d['filters'][0]['conditions']],ensure_ascii=False),'clear',[(q['fieldId'][-4:],q.get('isClear')) for q in d['fields'] if q.get('isClear')], d.get('actionId'), d.get('appId')==O); return n
if 'confirm' in sys.argv:
    f=Flow('6afaa371714186313dc33390','E2E-SALES-B6','salesr'); step(f,'6afaa371714186313dc3338c','6afaa371714186313dc3338c',f.nodes['6afaa371714186313dc3338c']['name'])
    print([r['name'] for r in f.rows][:5]); f.publish([NAME,'Create Delivery (Draft)'],'Confirm first takes off the message about a missing vendor; it is written again only when a dropship product still has none') if 'pub' in sys.argv else f.drop()
if 'cancel' in sys.argv:
    f=Flow('6b10ae657550ca82e6bcedd7','E2E-SALES-B6','salesr',force=True); step(f,'6b2cc685becccd95cf4aa82e','6b10ae657550ca82e6bcedd8',f.nodes['6b10ae657550ca82e6bcedd8']['name'])
    print([r['name'] for r in f.rows][-5:]); f.publish([NAME],'Cancel also takes off the message about a missing vendor') if 'pub' in sys.argv else f.drop()
