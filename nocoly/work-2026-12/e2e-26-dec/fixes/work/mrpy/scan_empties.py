"""read-only, offline: searches whose one condition takes several values (is any of) from code steps, of which some may be empty; from health/wfd (26 Dec)"""
import json, os
D='/tmp/claude-0/s/540252497051/scratchpad/uft/health/wfd'
ws={}
m=json.load(open('/tmp/claude-0/s/540252497051/scratchpad/uft/snap/menu.json'))
def walk(o):
    if isinstance(o,dict):
        i=o.get('workSheetId') or o.get('id'); n=o.get('workSheetName') or o.get('name')
        if i and n: ws[i]=n
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(m)
out=[]
def conds(o,acc):
    if isinstance(o,dict):
        if 'conditionValues' in o and 'filedId' in o: acc.append(o)
        else:
            for v in o.values(): conds(v,acc)
    elif isinstance(o,list):
        for v in o: conds(v,acc)
for f in os.listdir(D):
    d=json.load(open(f'{D}/{f}')); det=d.get('det') or {}
    for i,x in det.items():
        x=x.get('data',x) if isinstance(x,dict) else {}
        acc=[]; conds({k:v for k,v in x.items() if k in('filters','conditions','operateCondition','operationList')},acc)
        for c in acc:
            v=[q for q in c.get('conditionValues') or [] if q.get('controlId')]
            if len(v)>=3 : out.append((ws.get(x.get('appId'),x.get('appId')),d['name'],x.get('name'),c.get('filedValue'),c.get('conditionId'),len(v),(x.get('numberFieldValue') or {}).get('fieldValue'),d['id']))
out=sorted(set(out),key=str)
print(len(out))
for o in out: print(' | '.join(str(q) for q in o))
