import json,os
O='snap_2048'; N='snap'
raw={p['id']:p for p in json.load(open(f'{N}/workflows.json'))}; old={p['id']:p for p in json.load(open(f'{O}/workflows.json'))}
ch=[p for i,p in raw.items() if i not in old or p.get('lastModifiedDate')!=old[i].get('lastModifiedDate')]; who={}
for p in raw.values(): who[p['ownerAccount']['accountId']]=p['ownerAccount']['fullname'].split()[0]
print('workflows new',sum(i not in old for i in raw),'gone',[old[i]['name'] for i in old if i not in raw],'changed',len(ch))
for p in sorted(ch,key=lambda p:p['lastModifiedDate']): print('  ',p['lastModifiedDate'][5:16],who.get(p['lastModifiedBy'],p['lastModifiedBy'][:6]),'| ',p['_groupName'],'›',p['name'][:70])
out=[]
for f in os.listdir(f'{N}/ws'):
    x=json.load(open(f'{N}/ws/{f}')); y=json.load(open(f'{O}/ws/{f}')) if os.path.exists(f'{O}/ws/{f}') else None
    if not y: out.append('NEW SHEET '+x['info']['name']); continue
    a={r['ruleId']:json.dumps(r,sort_keys=True) for r in y['info'].get('rules') or []}; b={r['ruleId']:(json.dumps(r,sort_keys=True),r['name']) for r in x['info'].get('rules') or []}
    out+= [f"{x['info']['name']} rule: {n} {'new' if i not in a else 'changed'}" for i,(j,n) in b.items() if a.get(i)!=j]+[f"{x['info']['name']} rule gone {i}" for i in a if i not in b]
    ca={c['controlId']:c['controlName'] for c in y['info']['template']['controls']}; cb={c['controlId']:c['controlName'] for c in x['info']['template']['controls']}
    if set(ca)!=set(cb): out.append(f"{x['info']['name']} fields +{[cb[i] for i in cb if i not in ca][:4]} -{[ca[i] for i in ca if i not in cb][:4]}")
print('rules and fields since 20:48:',len(out)); [print('  ',o) for o in out[:40]]
