#!/usr/bin/env python3
"""verdict.py flow <id> <verdict> <why> [record …]  |  finding '<json>'  |  noticed <text>  |  show"""
import json,sys,os
F='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/mrp.json'
d=json.load(open(F)) if os.path.exists(F) else {"module":"mrp","flows":[],"findings":[],"noticed":[]}
a=sys.argv[1:]
if a[0]=='flow':
    d['flows']=[f for f in d['flows'] if f['id']!=a[1]]+[dict(id=a[1],verdict=a[2],why=a[3],records=a[4:])]; d['flows'].sort(key=lambda f:f['id'])
elif a[0]=='finding':
    x=json.loads(sys.stdin.read() if a[1]=='-' else a[1]); d['findings']=[f for f in d['findings'] if f['id']!=x['id']]+[x]; d['findings'].sort(key=lambda f:int(f['id'].split('-B')[-1]))
elif a[0]=='noticed': d['noticed'].append(a[1])
elif a[0]=='drop': d['findings']=[f for f in d['findings'] if f['id']!=a[1]]
elif a[0]=='show': print(json.dumps(d,ensure_ascii=False,indent=1)[:int(a[1]) if len(a)>1 else 4000])
assert all(f['verdict'] in('satisfied','partly','bug') for f in d['flows'])
json.dump(d,open(F,'w'),ensure_ascii=False,indent=1)
