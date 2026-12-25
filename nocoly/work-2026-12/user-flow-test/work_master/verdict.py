#!/usr/bin/env python3
"""Keep verdicts/master.json up to date.  verdict.py flow <id> <verdict> <why> [record …]   |  finding <json file>  |  noticed <text>  | show"""
import json,os,sys
P='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/master.json'
d=json.load(open(P)) if os.path.exists(P) else {'module':'master','flows':[],'findings':[],'noticed':[]}
a=sys.argv[1:]
if a[0]=='flow':
    f={'id':a[1],'verdict':a[2],'why':a[3],'records':a[4:]}; assert a[2] in('satisfied','partly','bug')
    d['flows']=sorted([x for x in d['flows'] if x['id']!=a[1]]+[f],key=lambda x:x['id'])
elif a[0]=='finding':
    n=json.load(open(a[1])); n=n if isinstance(n,list) else [n]
    for x in n: d['findings']=sorted([y for y in d['findings'] if y['id']!=x['id']]+[x],key=lambda y:(y['flow'],y['id']))
elif a[0]=='drop': d['findings']=[y for y in d['findings'] if y['id']!=a[1]]
elif a[0]=='noticed':
    if a[1] not in d['noticed']: d['noticed'].append(a[1])
json.dump(d,open(P,'w'),ensure_ascii=False,indent=1)
print(len(d['flows']),'flows,',len(d['findings']),'findings,',len(d['noticed']),'noticed |',', '.join(f"{x['id'][-2:]}:{x['verdict']}" for x in d['flows']))
