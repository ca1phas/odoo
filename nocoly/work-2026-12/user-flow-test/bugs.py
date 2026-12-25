#!/usr/bin/env python3
"""Findings to check again:  ./bugs.py <module>            what to do and what should happen (no cause)
                             ./bugs.py <module> --cause ID  the recorded cause and evidence, to read AFTER your own look"""
import json,sys,os
k=sys.argv[1]; v=json.load(open(f'verdicts/{k}.json')); F=v['findings']
if '--cause' in sys.argv:
    x=next(f for f in F if f['id']==sys.argv[sys.argv.index('--cause')+1]); print(json.dumps({a:x.get(a) for a in ('id','title','happens','cause','where','owner','evidence')},ensure_ascii=False,indent=1)[:3500]); sys.exit()
done={r['id'] for r in json.load(open(f'recheck/{k}.json'))['checks']} if os.path.exists(f'recheck/{k}.json') else set()
for x in F:
    if x['id'] in done: continue
    print(f"\n{x['id']} [{x['kind']}] {x['title']}  ({x.get('flow')} step {x.get('step')})\n  AT: {str(x.get('where'))[:200]}\n  REPEAT: {str(x.get('repeat'))[:900]}\n  SHOULD: {str(x.get('should'))[:400]}")
print(f"\n-- {len(F)} findings, {len(done)} already checked")
