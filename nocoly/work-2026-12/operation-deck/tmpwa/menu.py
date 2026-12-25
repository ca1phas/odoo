import json,sys
m=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/uat/snap/menu.json'))
print(type(m), len(m)); print(json.dumps(m[0])[:400])
sec={}
for x in m:
    sec.setdefault(x.get('section') or x.get('sectionName') or x.get('group') or '?',[]).append((x['name'],x['type']))
for k,v in sec.items(): print('##',k,':',' · '.join(n+('' if t==0 else ' [page]') for n,t in v))
