import json,sys
p='/tmp/claude-0/s/904649822862/scratchpad/uat/verdicts/finb.json'
def add(flows=(),findings=(),noticed=()):
    d=json.load(open(p))
    for x in flows: d['flows']=[y for y in d['flows'] if y['id']!=x['id']]+[x]
    for x in findings: d['findings']=[y for y in d['findings'] if y['id']!=x['id']]+[x]
    for x in noticed:
        if x not in d['noticed']: d['noticed'].append(x)
    json.dump(d,open(p,'w'),ensure_ascii=False,indent=1); print([ (y['id'],y['verdict']) for y in d['flows']],[y['id'] for y in d['findings']])
