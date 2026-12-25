from lib import *
from lib import _wf,_fn,_clean
P='lb/turn.json'; F=json.load(open(P)); sv=lambda: json.dump(F,open(P,'w'),indent=1)
SN='Inventory Sub - one reservation of a transfer at a time'
f=mk(F['trial']); n=F['t']
f.set(n,{'appId':TR,'appType':1,'actionId':'406','executeType':2,'filters':[{'spliceType':1,'conditions':[[cond(n,'The transfer',7,'406','6ac313b75e337edf2bf1ba04','Reference',33,'1',[const('URY/STOR/03854')])]]}]})
U=F['turn']
print(_wf.rename_process(s,U,SN) if hasattr(_wf,'rename_process') else '')
c=_wf.get_process_config(s,U); print(json.dumps(c.get('processVariables')),c.get('triggerType'))
v0=_wf.get_process_config(s,'6b0f821ed65a9e3ec9a2a6dd')['processVariables'][0]
if not c.get('processVariables'):
    r=_wf.save_process_config(s,U,{'isSaveVariables':True,'processVariables':[dict(v0,controlId='run',controlName='run',desc='The reservation that waits for its turn')]}); print(str(r)[:200])
c=_wf.get_process_config(s,U); print([(x['controlId'],x['controlName'],x['desc']) for x in c['processVariables']]); F['run']=c['processVariables'][0]['controlId']; sv(); print(wf_info(U))
