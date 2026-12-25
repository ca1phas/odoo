#!/usr/bin/env python3
# keeps verdicts/wms.json: reads a JSON piece from stdin with any of flows, findings, noticed; same id replaces
import json,sys,os
f='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/wms.json'
d=json.load(open(f)) if os.path.exists(f) else {"module":"wms","flows":[],"findings":[],"noticed":[]}
n=json.load(sys.stdin)
for k in ('flows','findings'):
    for x in n.get(k,[]):
        old=[i for i,y in enumerate(d[k]) if y['id']==x['id']]
        if x.get('gone'): d[k]=[y for y in d[k] if y['id']!=x['id']]; continue
        if old: d[k][old[0]]={**d[k][old[0]],**x}
        else: d[k].append(x)
for x in n.get('noticed',[]):
    if x not in d['noticed']: d['noticed'].append(x)
d['flows'].sort(key=lambda x:x['id']); json.dump(d,open(f,'w'),ensure_ascii=False,indent=1); print(len(d['flows']),'flows',len(d['findings']),'findings',len(d['noticed']),'noticed')
