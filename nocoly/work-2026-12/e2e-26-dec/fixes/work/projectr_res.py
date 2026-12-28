import json,sys
f,flow,run=sys.argv[1],sys.argv[2],int(sys.argv[3])
for l in open(f'results/{f}.jsonl'):
    d=json.loads(l)
    if d['flow']==flow and d['run']>=run: print(d['at'][11:],'run',d['run'],'step',d['no'],d['result'],[(c['label'],c['got'][:70],c['want'][:50]) for c in d['checks'] if not c['pass']][:6])
