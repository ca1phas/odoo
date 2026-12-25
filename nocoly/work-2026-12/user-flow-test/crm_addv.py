#!/usr/bin/env python3
"""stdin: {"flow":{...}, "findings":[...], "noticed":[...]} -> verdicts/crm.json (replaces same ids)"""
import json,sys
p='verdicts/crm.json'; d=json.load(open(p)); n=json.load(sys.stdin)
for k,l in (('flows',[n['flow']] if 'flow' in n else []),('findings',n.get('findings',[]))):
    for x in l: d[k]=[y for y in d[k] if y['id']!=x['id']]+[x]
d.setdefault('noticed',[]).extend(x for x in n.get('noticed',[]) if x not in d['noticed'])
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); json.load(open(p)); print([f['id'] for f in d['flows']],[f['id'] for f in d['findings']][-8:])
