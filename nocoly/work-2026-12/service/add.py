# add.py < json {"flow":{..},"findings":[..],"noticed":[..]} -> verdicts/service.json
import json,sys
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/service.json';d=json.load(open(p));n=json.load(sys.stdin)
for f in ([n['flow']] if 'flow' in n else []):
    d['flows']=[x for x in d['flows'] if x['id']!=f['id']]+[f]
for f in n.get('findings',[]): d['findings']=[x for x in d['findings'] if x['id']!=f['id']]+[f]
d['noticed']+=n.get('noticed',[])
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);print(len(d['flows']),'flows',len(d['findings']),'findings')
