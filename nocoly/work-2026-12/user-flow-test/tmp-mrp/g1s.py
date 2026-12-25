import sys; sys.argv=['x']; exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/g2.py').read().split("if __name__")[0])
J=json.load(open('tmp-mrp/g1w.json')); U=J['sub']; PV='6038a1cbf18158039fb40e68'
v=_wf.get_process_config(s,'6b2b292cffa867db91e36ac3')['processVariables'][0]
_wf.save_process_config(s,U,{'isSaveVariables':True,'processVariables':[dict(v,controlId='plan',controlName='plan',desc='plan')]}); print([(x['controlId'],x['controlName']) for x in _wf.get_process_config(s,U)['processVariables']])
_wf.update_process(s,U,name='Manufacturing Sub - A work order gets its planned times') if 'name' in _wf.update_process.__code__.co_varnames else None
f=mk(U,'MRPB-G1'); st=f.st; tn=f.nodes[st]['name']; print(tn,f.det[st].get('appId'),len(f.nodes))
C='''// The start and end of this work order in the plan. In: plan ({work order: [start, end]} as text), id (this work order). Out: start, end, any ('1' when it is in the plan).
var p = {}, id = String(input.id || ''); try { p = JSON.parse(input.plan || '{}'); } catch (e) {} var t = p[id];
output = { start: t ? t[0] : '', end: t ? t[1] : '', any: t ? '1' : '0' };
'''
if len(f.nodes)==1:
    k=f.add(st,CODE,'Its place in the plan',action='102'); ins=[('plan',f'${PV}-plan$'),('id',f'${st}-rowid$')]
    f.set(k,lambda x:x.update(code=C,inputDatas=[{'name':n,'value':z} for n,z in ins],maxRetries=1))
    r=_fn.test_code(s,U,k,C,[{'name':'plan','value':'{"1":["2026-12-28 09:00","2026-12-28 09:30"]}'},{'name':'id','value':'1'}],action_id='102'); print([(x['controlId'],x['value']) for x in r['data']['controls']])
    y,n=branch(f,k,'Is it in the plan?','Yes',[[cond(k,'Its place in the plan',14,'102','any','any',2,1,[{'value':'1'}])]],'No')
    write(f,y,'Its planned start and end',WO,st,[{'fieldId':PS,'type':16,'enumDefault':0,'fieldValue':f'${k}-start$'},{'fieldId':PE,'type':16,'enumDefault':0,'fieldValue':f'${k}-end$'}])
    finish(f,'Manufacturing Sub - A work order gets its planned times','one work order gets the start and end of the plan')
unlock(U)
f=mk(J['plan'],'MRPB-G1'); d=f.d(J['sp']); print([x['controlId'] for x in d.get('subProcessVariables') or []])
fl=copy.deepcopy([z for z in json.load(open('tmp-mrp/live.json'))['6b2b28c6ffa867db91e366e1']['nodes'] if z['name']=='A component for each line of the bill'][0]['d']['fields'][0]); fl.update(fieldId='plan',desc='plan',fieldValue=f"${J['k']}-plan$")
f.set(J['sp'],lambda x:x.update(fields=[fl],subProcessId=U,subProcessName='Manufacturing Sub - A work order gets its planned times'))
finish(f,'Manufacturing Orders: Plan','gives the open work orders a planned start and end')
