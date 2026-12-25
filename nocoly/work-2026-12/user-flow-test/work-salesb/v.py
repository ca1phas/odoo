# v.py < json {"flow":{...},"findings":[...],"noticed":[...]}: put a verdict into verdicts/salesb.json
import json,sys,os
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/salesb.json'
d=json.load(open(p)) if os.path.getsize(p)>2 else {}
d.setdefault('module','salesb');d.setdefault('flows',[]);d.setdefault('findings',[]);d.setdefault('noticed',[])
n=json.load(sys.stdin)
if 'flow' in n: d['flows']=[f for f in d['flows'] if f['id']!=n['flow']['id']]+[n['flow']]
ids={f['id'] for f in n.get('findings',[])}
d['findings']=[f for f in d['findings'] if f['id'] not in ids]+n.get('findings',[])
d['noticed']+=[x for x in n.get('noticed',[]) if x not in d['noticed']]
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);json.load(open(p));print([(f['id'],f['verdict']) for f in d['flows']],[f['id'] for f in d['findings']])
