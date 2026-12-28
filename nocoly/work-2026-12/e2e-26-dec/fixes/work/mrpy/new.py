import json,os,sys
since=sys.argv[1]; R='/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/'
for f in('4.1','4.2'):
    p=f'{R}{f}/mrp.jsonl'
    for l in open(p) if os.path.exists(p) else []:
        r=json.loads(l)
        if r['at']>='2026-12-28 '+since: print(f,r['at'][11:16],r['flow'][-2:],r['run'],r['no'],r['result'],r['secs'],'|','' if r['result']=='pass' else str(r['seen'])[-330:]+' | '+str(r.get('note'))[:160])
