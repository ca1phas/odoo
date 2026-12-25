"""keep verdicts/service.json up to date: import and call flow(...), finding(...), noticed(...)"""
import json,os
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/service.json'
D=json.load(open(P)) if os.path.exists(P) else {'module':'service','flows':[],'findings':[],'noticed':[]}
def _put(l,x):
    for i,o in enumerate(l):
        if o['id']==x['id']: l[i]=x; return
    l.append(x)
def flow(id,verdict,why,records): assert verdict in('satisfied','partly','bug'); _put(D['flows'],dict(id=id,verdict=verdict,why=why,records=records)); D['flows'].sort(key=lambda f:f['id']); save()
def finding(**k):
    for f in ('id','flow','step','kind','title','happens','should','repeat','cause','where','owner','effect','evidence','seen_twice'): assert f in k,f
    assert k['kind'] in('bug','gap'); _put(D['findings'],k); save()
def drop(id): D['findings'][:]=[f for f in D['findings'] if f['id']!=id]; save()
def noticed(t):
    if t not in D['noticed']: D['noticed'].append(t); save()
def save(): json.dump(D,open(P,'w'),ensure_ascii=False,indent=1)
def show(): print({f['id']:f['verdict'] for f in D['flows']}, [f['id']+' '+f['kind']+': '+f['title'] for f in D['findings']], len(D['noticed']),'noticed')
