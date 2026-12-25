# python3 wmsblib/v.py <<'J' {"flows":[..],"findings":[..],"noticed":[..]} J   upsert by id
import json,sys
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/wmsb.json';d=json.load(open(p));n=json.load(sys.stdin)
for k in('flows','findings'):
    for x in n.get(k,[]):
        for i,y in enumerate(d[k]):
            if y['id']==x['id']: d[k][i]={**y,**x};break
        else:d[k].append(x)
d['noticed']+=[x for x in n.get('noticed',[]) if x not in d['noticed']]
d['flows'].sort(key=lambda f:f['id'])
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);print([f['id']+' '+f['verdict'] for f in d['flows']],[f['id'] for f in d['findings']])
