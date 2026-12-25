import sys; sys.path.insert(0,'tmp-mrp'); from rl import *
R='6fbc4d9d'; RDY='6fbc4d9d-49f6-44e8-a8da-b0e6c81d52db'
def ff(fs): 
    out=[]
    for f in fs or []:
        out+= ff(f.get('groupFilters')) if f.get('groupFilters') else [(f.get('controlId','')[-5:],f.get('filterType'),[str(x)[:40] for x in f.get('values') or []])]
    return out
w=Sheet('Work Orders','x','mrp'); print([m for m in dir(w) if not m.startswith('_')])
r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','custom-actions',w.id,'-a',APP],capture_output=True,text=True).stdout
try: b=json.loads(r); b=b.get('data',b) if isinstance(b,dict) else b
except Exception: print(r[:300]); b=[]
for x in b: print('BTN',x.get('btnId'),x.get('name'),x.get('showType'),ff(x.get('filters')),x.get('workflowId'))
if 1:
    b=w.rules if not callable(w.rules) else w.rules()
for x in b: print('RULE',x.get('ruleId'),x.get('name'),x.get('type'),x.get('disabled'),ff(x.get('filters')),[(y['type'],[c.get('controlId','')[-5:] for c in y['controls']],y.get('message')) for y in x['ruleItems']])
# where Ready is named in fields of neighbours
for n in ['Work Orders','Manufacturing Orders','Work Centers','Operations','Operation Deck','Manufacturing Components']:
    i=ctrls(n); i=i.get('data',i); 
    for c in i['template']['controls']:
        if R in json.dumps(c.get('advancedSetting') or {}): print(n,c['controlName'],c['type'],json.dumps(c.get('advancedSetting'))[:300])
    for v in i['views']:
        if R in json.dumps(v): print(n,'VIEW',v['name'],ff(v.get('filters')))
o=_ops=[c for c in (lambda i:i.get('data',i))(ctrls('Operations'))['template']['controls'] if c['controlName']=='Sequence'][0]; print(o['controlId'],o['advancedSetting'].get('defsource'))
from collections import Counter
print(Counter(str(x.get('6b29326260452c88e554ae69')) for x in rows(w.id)))
unlock(w.id) if False else None
