#!/usr/bin/env python3
"""v.py < json : merges {"flow":{...},"findings":[...],"noticed":[...]} into verdicts/mrp.json"""
import json,sys
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/mrp.json'; d=json.load(open(p)); n=json.load(sys.stdin)
f=n.get('flow')
if f: d['flows']=[x for x in d['flows'] if x['id']!=f['id']]+[f]; d['flows'].sort(key=lambda x:x['id'])
for g in n.get('findings',[]): d['findings']=[x for x in d['findings'] if x['id']!=g['id']]+[g]
for t in n.get('noticed',[]):
    if t not in d['noticed']: d['noticed'].append(t)
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); print(len(d['flows']),'flows',[x['id'] for x in d['findings']])
