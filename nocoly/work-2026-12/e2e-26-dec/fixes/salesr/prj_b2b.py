import sys; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/salesr']
from prj_b2 import *; from fixlib import _fn,_wf
src=json.load(open(f'{UAT}/night/salesr-6b2e2a53becccd95cfc25e25.json'))['det']['6b2e2a83becccd95cfc31db6']; TO='6b2e2a5df628c04aa3fde072'; OO='6b2e2a5bfde3866cd8d84634'
nm={c['controlId']:c['controlName'].strip() for c in Sheet('Activities').controls}; cn=Sheet('Contacts').c('Display Name')['controlId']; st,t,c=G['st'],G['t'],G['c']
want=('Summary','Due Date','Assigned To','Status','Notes','Active','Activity Types','About','Order'); fs=[]
for x in src['fields']:
    n=nm.get(x['fieldId'])
    if n not in want: continue
    y=copy.deepcopy(x); y.pop('fieldName',None)
    if y.get('nodeId')==OO: y.update(nodeId=st,sureNodeId=st,nodeTypeId=0,nodeActionId='',nodeName=S0)
    if y.get('nodeId')==TO: y.update(nodeId=t,sureNodeId=t,nodeName='The activity type To-Do')
    if n=='Summary': y['fieldValue']=f'Upsell ${st}-{NO}$'
    if n=='Notes': y['fieldValue']=f'More was delivered on ${st}-{NO}$ than ${c}-{cn}$ ordered. Agree on the extra quantity with the customer and add it to the order, so that it can be invoiced.'
    fs.append(y)
assert len(fs)==len(want),[nm.get(x['fieldId']) for x in fs]
if 'act' not in G:
    a=f.add(G['yes'],ACTION,'A to-do for the salesperson',action='1',ws=AC); f.set(a,dict(appId=AC,appType=1,actionId='1',fields=fs)); G['act']=a; json.dump(G,open(P,'w'))
f._read(); print([(nm.get(x['fieldId']),x.get('fieldValue') or (x.get('nodeName'),x.get('fieldValueName') or x.get('fieldValueId'))) for x in f.d('A to-do for the salesperson')['fields'] if x.get('fieldValue') or x.get('fieldValueId')])
ok,t_=f.check(); print(ok,t_[:300])
if ok and 'go' in sys.argv:
    r=_wf.publish(s,wid,True); print('published',(r or {}).get('isPublish'),wf_info(wid)); change_log(kind='workflow',id=wid,name=N,finding='E2E-PRJ-B2',lane='salesr',steps=['new workflow'],what='An order that becomes an Upselling Opportunity gives its salesperson a to-do',before='',after=wf_info(wid)['version'])
