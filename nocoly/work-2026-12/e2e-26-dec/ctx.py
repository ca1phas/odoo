#!/usr/bin/env python3
"""Where a module stands:  ./ctx.py crm [n last steps, default 14]"""
import json,sys
k=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 14; v=json.load(open(f'verdicts/{k}.json'))
print('VERDICTS'); [print(f" {x['id']} {x['verdict']}: {x['why'][:260]} | records: {'; '.join(map(str,x.get('records') or []))[:700]}") for x in v['flows']]
print('FINDINGS (go on with the next number)'); [print(f" {x['id']} {x['kind']} {x['flow']}.{x['step']}: {x['title']}") for x in v['findings']]
if v.get('noticed'): print('NOTICED',' ; '.join(map(str,v['noticed']))[:1200])
R=[json.loads(l) for l in open(f'results/{k}.jsonl')]; print('LAST STEPS LOGGED'); [print(f" {r['at'][11:16]} {r['flow']}.{r['no']} {r['result']}: {r['seen'][:330]}{' | NOTE '+r['note'][:200] if r.get('note') else ''}") for r in R[-n:]]
