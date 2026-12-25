import json
UAT='/tmp/claude-0/s/904649822862/scratchpad/uat'
d=json.load(open(UAT+'/flows/service.json')); m=json.load(open(UAT+'/modules.json'))['modules']['service']
cov=' | '.join(c for f in d['flows'] for c in f['covers']); nc=' | '.join(x['item'] for x in d['not_covered'])
menu={r['name']:r['id'] for r in json.load(open(UAT+'/snap/menu.json')) if r['type']==0}
W=[w for w in json.load(open(UAT+'/snap/wfindex.json')) if w['module']=='service' and w['on'] and w['kind']!='button']
print('worksheets missing',[w for w in m['worksheets'] if w not in [c for f in d['flows'] for c in f['covers']]])
for w in m['worksheets']:
    x=json.load(open(f"{UAT}/snap/ws/{menu[w]}.json"))
    for b in x['btns'] or []:
        if b['name']+' (button' not in cov and b['name'] not in nc: print('button missing',w,b['name'])
    for r in x['info'].get('rules') or []:
        if not r.get('disabled') and r['name'] not in cov and r['name'] not in nc: print('rule missing',w,r['name'])
for w in W:
    if w['name'] not in cov and w['name'] not in nc: print('automation missing',w['ws'],w['name'])
allnames=[w['name'] for w in json.load(open(UAT+'/snap/wfindex.json'))]
for f in d['flows']:
    for c in f['covers']:
        if c.endswith('(automation)') and c[:-13] not in allnames: print('unknown automation',f['id'],c)
    assert [s['no'] for s in f['steps']]==list(range(1,len(f['steps'])+1)) and all(s['type'] in('normal','refusal','automation','cross-module') and s['expect'] and s['where'] for s in f['steps']) and f['kind'] in('main','exception','setup','reporting')
print('ok',len(d['flows']),sum(len(f['steps']) for f in d['flows']),'steps;',{t:sum(s['type']==t for f in d['flows'] for s in f['steps']) for t in('normal','refusal','automation','cross-module')})
