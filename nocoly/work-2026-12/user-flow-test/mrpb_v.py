"""stdin JSON {"flows":[],"findings":[],"noticed":[]} -> verdicts/mrpb.json, same id replaces"""
import json,sys,os
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/mrpb.json'
d=json.load(open(p)) if os.path.exists(p) and os.path.getsize(p) else {}
d.setdefault('module','mrpb')
n=json.load(sys.stdin)
for k in('flows','findings'):
    d.setdefault(k,[])
    for x in n.get(k,[]):
        i=next((i for i,y in enumerate(d[k]) if y['id']==x['id']),None)
        if i is None: d[k].append(x)
        else: d[k][i]=x
d.setdefault('noticed',[]).extend(x for x in n.get('noticed',[]) if x not in d['noticed'])
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1)
print([(f['id'],f['verdict']) for f in d['flows']],[f['id'] for f in d['findings']])
