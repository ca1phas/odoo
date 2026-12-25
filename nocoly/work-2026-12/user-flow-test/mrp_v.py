"""./mrp_v.py < json   {flow:{id,verdict,why,records}, findings:[..without id..], noticed:[..]}  adds to verdicts/mrp.json, numbers findings"""
import json,sys
p='verdicts/mrp.json'; d=json.load(open(p)); n=json.load(sys.stdin)
if n.get('flow'): d['flows']=[f for f in d['flows'] if f['id']!=n['flow']['id']]+[n['flow']]
k=max([int(f['id'].split('B')[-1]) for f in d['findings']] or [0])
for f in n.get('findings',[]):
    k+=1; d['findings'].append({'id':f'MRP-B{k}',**f}); print(f'MRP-B{k}',f['title'])
d.setdefault('noticed',[]).extend(n.get('noticed',[]))
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); json.load(open(p)); print('ok',len(d['flows']),'flows')
