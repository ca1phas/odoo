import sys; sys.path.insert(0,'.')
from fixlib import *
import fixlib as F
r=F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,'6b2876f8ffa867db91d356d0',next(x['id'] for x in F._fn.summarize_flow_nodes(F._fn.get_nodes(s,'6b2876f8ffa867db91d356d0'),'6b2876f8ffa867db91d356d0')['nodes'] if x['name']=='The reordering rules of its route look again'),13)))
print({k:(v if not isinstance(v,(list,dict)) else '..') for k,v in r.items() if v}); 
SR='6ac324096f62fbbb4fe6e66e'; NAME='The stock rules into it note the new path'
def go(wid,after,codestep):
    f=Flow(wid,'WMSB-B3','purchase')
    try:
        a=f.id(after); cs=f.id(codestep); st=f.rows[0]['id']; stn=f.rows[0]['name']
        n=f.add(a,MANY,NAME,None,action='412',ws=SR)
        tmpl=json.loads(json.dumps(r)); c0=tmpl['filters'][0]['conditions'][0][0]
        # condition: Destination Location is this location
        dl=next(x for x in SEARCHC if x['filedId']=='6ac327670e590eb436fe2fe4')
        c=copy.deepcopy(dl); c.update(nodeId=n,nodeName=NAME,actionId='412',conditionId='33')
        c['conditionValues']=[dict(c['conditionValues'][0],nodeId=st,nodeName=stn,nodeType=0,controlId='rowid',controlName='Record ID',actionId='')]
        tmpl['filters']=[dict(tmpl['filters'][0],conditions=[[c]])]
        fl=tmpl['fields'][0]; tmpl['fields']=[dict(fl,fieldId='6b2876ad60452c88e554814e',fieldValue=f'${cs}-path$',alias='x_rule_dest_path')]
        tmpl['appId']=SR; tmpl.pop('name',None); tmpl.pop('sorts',None)
        f.set(n,tmpl); f.show(); print(json.dumps(f.d(n),ensure_ascii=False)[:1800]); print(f.check())
        f.publish([NAME],'when the path of a location changes, the stock rules that bring goods into it note the new path')
    except Exception as e: print('ERR',type(e).__name__,e); f.drop()
B2='6b283752becccd95cfd2b1ac'
row=next(x for x in F._fn.summarize_flow_nodes(F._fn.get_nodes(s,B2),B2)['nodes'] if x['name']=='The stock rules into this location')
SEARCHC=F._clean((lambda d:d.get('data',d))(F._fn.get_node_detail(s,B2,row['id'],row['type'])))['filters'][0]['conditions'][0]
if len(sys.argv)>1: go('6afbc3191a2680294a35aa12','Write full path','Compute full path'); go('6afbc3371a2680294a35b78e','Write descendant path','Compute descendant path')
