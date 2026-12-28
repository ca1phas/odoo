import json,collections,sys
since=sys.argv[1]
for f,t in (('sales','salesx'),('project','projectx'),('wms','wmsx')):
    c=collections.OrderedDict()
    try: L=open(f'/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/4.0/{f}.jsonl')
    except FileNotFoundError: continue
    for l in L:
        r=json.loads(l)
        if r['tag']==t and r['at']>'2026-12-28 13:30:00':
            c.setdefault((r['flow'][4:],r.get('run')),[]).append((r['no'],r['result']))
            if r['result']!='pass' and r['at'][11:16]>=since: print(r['at'][11:16],r['flow'][4:],'run',r.get('run'),'step',r['no'],r['result'],(str(r.get('seen'))+' | '+str(r.get('note') or ''))[:520])
    for k,v in c.items(): print(k,len(v),dict(collections.Counter(x[1] for x in v)))
