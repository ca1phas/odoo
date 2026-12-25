import json,sys
for f in sys.argv[1:]:
    g=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/'+f))
    print('##',f)
    for u,b in g:
        i=b.index('}{')+1; d=json.loads(b[i:])['data']; rid=json.loads(b[:i])['reportId']
        n=json.load(open('work_project/chart_%s.json'%rid)).get('name')
        if n not in('Burndown',) and 'stage' not in (n or '').lower(): continue
        m=d.get('map') or []
        nm=d.get('valueMap') or {}
        if n=='Burndown':
            for s in m:
                v=s.get('value') or []; print(n,'|',s.get('key'),v[-1] if isinstance(v,list) and v else v)
        else: print(n,'|',json.dumps(m,ensure_ascii=False)[:500])
