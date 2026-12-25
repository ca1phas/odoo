# vd.py < json {"flow":{...},"findings":[...],"noticed":[...]} : adds or replaces in verdicts/sales.json
import json,sys
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/sales.json'
d=json.load(open(p)); n=json.load(sys.stdin)
for k,key in (('flow','flows'),):
    if k in n: d[key]=[x for x in d[key] if x['id']!=n[k]['id']]+[n[k]]
for f in n.get('findings',[]): d['findings']=[x for x in d['findings'] if x['id']!=f['id']]+[f]
d.setdefault('noticed',[]).extend(x for x in n.get('noticed',[]) if x not in d['noticed'])
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); print(len(d['flows']),'flows',len(d['findings']),'findings')
