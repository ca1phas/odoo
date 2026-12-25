# addv.py: reads {"flow":{..},"findings":[..],"noticed":[..]} on stdin and adds it to verdicts/purchase.json
import json,sys
p='verdicts/purchase.json';d=json.load(open(p));n=json.load(sys.stdin)
d['flows']=[f for f in d['flows'] if f['id']!=n['flow']['id']]+[n['flow']];d['flows'].sort(key=lambda f:f['id'])
ids={f['id'] for f in n.get('findings',[])}
d['findings']=[f for f in d['findings'] if f['id'] not in ids]+n.get('findings',[])
d['noticed']+= [x for x in n.get('noticed',[]) if x not in d['noticed']]
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);print(len(d['flows']),'flows',len(d['findings']),'findings')
