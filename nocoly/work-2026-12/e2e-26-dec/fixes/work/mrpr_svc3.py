"""E2E-SVC-B3: a return takes the goods of the owner they came in with. The step compared the first letters of the owner's NAME with the owner's record id in the key of the stock line."""
import json,sys,copy; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from fixlib import _fn
W='6b0f81ded8ba16a402f3b622'; STEP='Only what the original transfer brought'; OWN='6ac327555e337edf2bf1bfae'; FN='Owner Key (Service)'
def field():
    w=Sheet('Stock Move Lines','E2E-SVC-B3','mrpr'); l=[c for c in w.controls if c['controlName']==FN]
    if l: return l[0]['controlId']
    c=w.c('6b29ee37ee32e0febcefa990'); new={k:copy.deepcopy(c[k]) for k in('type','enumDefault','strDefault','fieldPermission','advancedSetting','size','row','sourceControlType') if k in c}
    new.update(controlName=FN,alias='x_owner_key',dataSource=f'${OWN}$',sourceControlId='6b2aee8460452c88e555c0b3'); w.add([new],'hidden record id of the owner, for the workflows'); c=w.c(FN)
    say('  read back',{k:c.get(k) for k in('controlId','type','dataSource','sourceControlId','fieldPermission','strDefault','alias')}); return c['controlId']
OLD="function k8(l,o){return sid(l).slice(0,8)+'|'+sid(o).slice(0,8);}"
NEW="// 26 Dec 2026: the owner comes as its record id (Owner Key), as in the key of a stock line; its name never matched and an owner's goods were not reserved.\nfunction oid(v){v=sid(v);return /^[0-9a-f]{8}-/i.test(v)?v:'';}\nfunction k8(l,o){return sid(l).slice(0,8)+'|'+oid(o).slice(0,8);}"
if __name__=='__main__':
    k=field(); f=Flow(W,'E2E-SVC-B3','mrpr')
    try:
        n=f.id(STEP); c=f.code(n)
        if c.count(OLD)!=1: raise Stop('the code is not the one I read')
        def ch(d):
            d['code']=c.replace(OLD,NEW); m=0
            for q in d['inputDatas']:
                if q['name'] in('own','own__2','hown','hown__2'):
                    if not q['value'].endswith(OWN+'$'): raise Stop('input '+q['name']+' reads something else')
                    q['value']=q['value'].replace(OWN,k); m+=1
            if m!=4: raise Stop(f'{m} inputs')
        f.set(n,ch); U='3e310e08-b9e5-4b31-96b1-6126ae841565'
        r=f.results(n,{'id':'["a1","a2"]','lot':'["",""]','own':json.dumps([U,'']),'qty':'["2","3"]','uf':'["1","1"]','pf':'["1","1"]','me':'m','used':'{}'}); say('  try:',json.dumps(r,ensure_ascii=False)[:300])
        d=_fn.get_node_detail(s,W,n,CODE); d=d.get('data',d); fm=d.get('formulaMap') or {}; say('  types:',[(q['name'],(fm.get(q['value'].strip('$')) or {}).get('type')) for q in d['inputDatas'] if 'own' in q['name']])
        if '--publish' in sys.argv: f.publish([STEP],'A return takes the goods of the owner they came in with')
        else: say(json.dumps(f.diff(quiet=True),ensure_ascii=False)[:700]); f.drop()
    except Exception: f.drop(); raise
