import json,sys,collections
R=sys.argv[1]; o=collections.OrderedDict()
for l in open(f'rounds/{R}/mrp.jsonl'):
    r=json.loads(l); o.setdefault((r['flow'][-2:],r['run']),[]).append(r)
for (f,run),rs in o.items():
    last={}; [last.__setitem__(r['no'],r) for r in rs]
    bad=[r for r in rs if r['result'] not in('pass','looked','skip')]
    print(f, run, f"{len(last)} steps", 'ok' if not bad else '')
    for r in bad: print('   ',r['no'],r['result'],r['at'][11:16],r['secs'],(r['note'] or '')[:220], [(c['label'],c['got'][:90],c['want'][:50]) for c in r['checks'] if not c['pass']][:4])
