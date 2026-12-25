#!/usr/bin/env python3
"""verdict.py flow <id> <verdict> <why> [record ...] | finding <json> | noticed <text>   keeps verdicts/finance.json"""
import json,os,sys
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/finance.json'
d=json.load(open(P)) if os.path.exists(P) else {'module':'finance','flows':[],'findings':[],'noticed':[]}
k=sys.argv[1]
if k=='flow':
    i,v,w,*r=sys.argv[2:]; assert v in ('satisfied','partly','bug')
    d['flows']=[f for f in d['flows'] if f['id']!=i]+[{'id':i,'verdict':v,'why':w,'records':r}]; d['flows'].sort(key=lambda f:f['id'])
elif k=='finding':
    f=json.loads(sys.stdin.read() if sys.argv[2]=='-' else sys.argv[2]); d['findings']=[x for x in d['findings'] if x['id']!=f['id']]+[f]
elif k=='noticed':
    if sys.argv[2] not in d['noticed']: d['noticed'].append(sys.argv[2])
elif k=='drop': d['findings']=[x for x in d['findings'] if x['id']!=sys.argv[2]]
json.dump(d,open(P,'w'),ensure_ascii=False,indent=1); print(len(d['flows']),'flows',len(d['findings']),'findings')
