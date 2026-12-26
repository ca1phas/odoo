import json,glob
U='/tmp/claude-0/s/540252497051/scratchpad/uft'; M={x['id']:x['name'] for x in json.load(open(f'{U}/snap/menu.json')) if x['type']==0}
d=json.load(open(f'{U}/health/maildetails.json')); out=[]
for x in d:
    if not x['on'] or x['name'].startswith('ZZ') or x['wf']=='6ab0aac1789584ded3230fe1': continue
    L=json.load(open(f'{U}/mail/live/{x["wf"]}.json')); R=L['rows']; k=[i for i,r in enumerate(R) if r['id']==x['node']][0]; dep=R[k]['depth']; keep=[]
    for r in reversed(R[:k]):
        if r['depth']<=dep: keep.append(r); dep=min(dep,r['depth'])
    print('##',x['name'],'>',x['step'])
    for r in reversed(keep):
        t=L['det'][r['id']]; ws=M.get(t.get('appId') or '',(t.get('appId') or '')[:8]); 
        if r['type'] in (1,): continue
        extra=''
        if r['type']==14: extra=' OUT '+','.join(c['controlName'] for c in t.get('controls') or [])
        if r['type']==2: extra=' IF'
        print(f"  {r['name']} [{r['type_name']}{' '+str(r['action']) if r.get('action') else ''}] {r['id']} {ws}{extra}")
    n=[r for r in R[k+1:k+4]]; print('    then:',[(r['name'],r['depth']) for r in n],'mail depth',R[k]['depth'])
