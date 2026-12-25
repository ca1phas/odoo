import json,sys
p='verdicts/sales.json'; d=json.load(open(p)); n=json.load(sys.stdin)
for f in n.get('flows',[]):
    d['flows']=[x for x in d['flows'] if x['id']!=f['id']]+[f]
for f in n.get('findings',[]):
    d['findings']=[x for x in d['findings'] if x['id']!=f['id']]+[f]
for t in n.get('noticed',[]):
    if t not in d['noticed']: d['noticed'].append(t)
d['flows'].sort(key=lambda x:x['id'])
s=json.dumps(d,indent=1,ensure_ascii=False); open(p,'w').write(s+'\n'); print(len(d['flows']),'flows',len(d['findings']),'findings')
