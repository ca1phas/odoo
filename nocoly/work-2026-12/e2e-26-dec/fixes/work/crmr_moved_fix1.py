import sys; sys.argv=['x','']; exec(open('/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/crmr_moved.py').read())
f=mk(J['wf']); old=f.id('Who gets the answer'); x=J['applicant']
z=f.add(J['company'],1001,'Who gets the answer: the recruiter',action='401',extra={'appType':20}); f.set(z,{'appType':20,'selectNodeId':x,'actionId':'401','fields':[{'fieldId':A_REC,'fieldName':'Recruiter','type':26}]})
W=J['words']; d=f.d(W); f.set(W,dict(inputDatas=[dict(name=i['name'],value=i['value'].replace(old,z),type=None,nodeId='') for i in d['inputDatas']]))
f._read(); f.added.add(old); f.remove(old); keep(who=z)
w=_fn.get_node_detail(s,J['wf'],W,14); w=w.get('data',w); print('types',{k[-12:]:(v or {}).get('type') for k,v in (w.get('formulaMap') or {}).items() if '-' in k})
n=_fn.get_nodes(s,J['wf']); m=n.get('flowNodeMap') or n; print('exceptions',[v.get('name') for v in m.values() if isinstance(v,dict) and v.get('isException')]); print('valid',f.check())
