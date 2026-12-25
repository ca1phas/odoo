import json,sys
p='verdicts/finance.json';d=json.load(open(p,encoding='utf-8'));n=json.load(sys.stdin)
for f in n.get('flows',[]):
    d['flows']=[x for x in d['flows'] if x['id']!=f['id']]+[f]
d['flows'].sort(key=lambda x:x['id'])
for f in n.get('findings',[]):
    d['findings']=[x for x in d['findings'] if x['id']!=f['id']]+[f]
d['noticed']+= [x for x in n.get('noticed',[]) if x not in d['noticed']]
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1);print(len(d['flows']),len(d['findings']))
