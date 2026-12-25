#!/usr/bin/env python3
"""Keep verdicts/project.json.  verdict.py flow ID verdict "why" "rec1|rec2"   |  verdict.py finding '<json>'  |  verdict.py notice "text" """
import json,sys,os
F='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/project.json'
d=json.load(open(F)) if os.path.exists(F) else {"module":"project","flows":[],"findings":[],"noticed":[]}
a=sys.argv[1:]
if a[0]=='flow':
    x={"id":a[1],"verdict":a[2],"why":a[3],"records":[r for r in (a[4].split('|') if len(a)>4 else []) if r]}
    assert a[2] in('satisfied','partly','bug')
    d['flows']=sorted([f for f in d['flows'] if f['id']!=a[1]]+[x],key=lambda f:f['id'])
elif a[0]=='finding':
    x=json.loads(a[1]) if a[1]!='-' else json.load(sys.stdin); d['findings']=sorted([f for f in d['findings'] if f['id']!=x['id']]+[x],key=lambda f:int(f['id'].split('-B')[1]))
elif a[0]=='drop': d['findings']=[f for f in d['findings'] if f['id']!=a[1]]
elif a[0]=='notice':
    if a[1] not in d['noticed']: d['noticed'].append(a[1])
json.dump(d,open(F,'w'),ensure_ascii=False,indent=1); print([(f['id'],f['verdict']) for f in d['flows']],[f['id'] for f in d['findings']],len(d['noticed']))
