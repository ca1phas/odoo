import json,sys,glob
for f in sys.argv[1:]:
    for l in open(f'/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/4.0/{f}.jsonl'):
        r=json.loads(l)
        if f=='extra' and r['flow']!='E2E-NEW-22': continue
        print(r['at'][11:16],r['flow'][4:],r['no'],r['result'],'' if r['result']=='pass' else (r.get('seen') or '')[:330])
