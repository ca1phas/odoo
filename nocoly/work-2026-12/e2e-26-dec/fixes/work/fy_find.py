"""search the dump of all workflow steps (26 Dec): fy_find.py <text> [subprocess|any] -> workflow, step"""
import json,os,sys
D='/tmp/claude-0/s/540252497051/scratchpad/uft/health/wfd/'; t=sys.argv[1]; kind=sys.argv[2] if len(sys.argv)>2 else 'any'; n=0
for f in sorted(os.listdir(D)):
    if not f.endswith('.json'): continue
    raw=open(D+f,encoding='utf-8').read()
    if t not in raw: continue
    d=json.loads(raw); hit=[]
    for i,x in d['det'].items():
        if kind=='subprocess':
            if x.get('subProcessId')==t: hit.append((d['nodes'].get(i,{}).get('name'),i))
        elif t in json.dumps(x,ensure_ascii=False): hit.append((d['nodes'].get(i,{}).get('name'),i[-6:]))
    if hit: n+=1; print(d['id'],d['name'],'|',hit[:7])
print(n,'workflows')
