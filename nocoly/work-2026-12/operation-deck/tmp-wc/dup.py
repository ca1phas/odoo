import json,sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
menu={m['name']:m['id'] for m in json.load(open(S+'menu.json')) if m['type']==0}
for n in sys.argv[1:]:
    d=json.load(open(S+'ws/'+menu[n]+'.json')); by={}
    for c in d['info']['template']['controls']: by.setdefault(c['controlName'],[]).append(c)
    rank=lambda c: 2 if c['type'] in (22,52,10010) else 1 if (c.get('fieldPermission') or '111')[0]=='0' else 0
    for k,l in by.items():
        if len(l)>1: l.sort(key=rank); print(n,'|',k,'->',[(c['type'],c.get('fieldPermission'),c.get('row')) for c in l])
