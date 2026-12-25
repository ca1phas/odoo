import json,sys
for k in ['finance','finb','wms','wmsb','wmsc','wmsd','wmsz','sales','salesb','mrp','mrpb','pos','crm','service','hr','purchase','master']:
    L={}
    for l in open(f'results/{k}.jsonl'):
        r=json.loads(l); L[(r['flow'],str(r['no']))]=r['at']
    F=json.load(open(f'flows/{k}.json'))['flows']; V={x['id'] for x in json.load(open(f'verdicts/{k}.json'))['flows']}
    o=[(f['id'].split('-')[1],sum((f['id'],str(s['no'])) not in L for s in f['steps']),len(f['steps'])) for f in F if f['id'] not in V]
    print(f"{k:8} left {sum(x[1] for x in o):3} last {max(L.values())[11:16] if L else '-'} | "+' '.join(f"{a}:{b}/{c}" for a,b,c in o))
