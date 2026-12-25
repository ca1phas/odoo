#!/usr/bin/env python3
"""addflow.py file.json : puts flow, findings, noticed into verdicts/finance.json (replaces the same ids)"""
import json,sys
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/finance.json'; v=json.load(open(P)); n=json.load(open(sys.argv[1]))
v['flows']=[f for f in v['flows'] if f['id']!=n['flow']['id']]+[n['flow']]
for x in n.get('findings',[]): v['findings']=[f for f in v['findings'] if f['id']!=x['id']]+[x]
for x in n.get('noticed',[]):
    if x not in v['noticed']: v['noticed'].append(x)
json.dump(v,open(P,'w'),ensure_ascii=False,indent=1); print(len(v['flows']),len(v['findings']),len(v['noticed']))
