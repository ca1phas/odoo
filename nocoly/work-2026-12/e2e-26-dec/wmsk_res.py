#!/usr/bin/env python3
"""./wmsk_res.py <round> [flow number …] [--all]   steps of a round for wms: failing checks only (or all)"""
import json,sys
a=sys.argv[1:]; al='--all' in a; a=[x for x in a if x!='--all']; rnd=a.pop(0); want=['E2E-WMS-'+x.zfill(2) for x in a]
R={}
for l in open(f'/tmp/claude-0/s/540252497051/scratchpad/uft/rounds/{rnd}/wms.jsonl'):
    r=json.loads(l)
    if want and r['flow'] not in want: continue
    R.setdefault((r['flow'],r['run']),[]).append(r)
for (f,run),l in R.items():
    print(f,'run',run,'|',' '.join(f"{r['no']}{'' if r['result']=='pass' else ':'+r['result'].upper()}({r['secs']})" for r in l),'| last',l[-1]['at'][5:16])
    for r in l:
        if r['result'] in('fail','error','blocked') or al:
            print('  ',r['no'],r['at'][11:16],r['note'][:260],r['shot'] if r['result']!='pass' else '')
            for c in r['checks']:
                if not c['pass']: print('      ✗',c['label'][:90],'| got',c['got'][:170],'| want',c['want'][:120])
