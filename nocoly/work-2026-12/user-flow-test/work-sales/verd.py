#!/usr/bin/env python3
"""verd.py < a JSON object with any of: flow {…}, finding {…}, noticed "…"   (adds or replaces by id) into verdicts/sales.json"""
import json,sys
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/sales.json'
d=json.load(open(P)); x=json.load(sys.stdin)
def put(l,o):
    for i,y in enumerate(l):
        if y['id']==o['id']: l[i]=o; return
    l.append(o)
for o in x.get('flows',[]): put(d['flows'],o)
for o in x.get('findings',[]): put(d['findings'],o)
for n in x.get('noticed',[]):
    if n not in d['noticed']: d['noticed'].append(n)
for i in x.get('drop',[]): d['findings']=[f for f in d['findings'] if f['id']!=i]
for i in x.get('unnotice',[]): d['noticed']=[f for f in d['noticed'] if not f.startswith(i)]
d['flows'].sort(key=lambda f:f['id'])
json.dump(d,open(P,'w'),ensure_ascii=False,indent=1); print(len(d['flows']),'flows',len(d['findings']),'findings',len(d['noticed']),'noticed')
