import json,subprocess,re,sys
sys.argv=['x']; exec(open('cfg.py').read().split("skip={")[0])
P={'Timesheet Analysis':'6b2ac89a880b6e1f7f90612f','Project Margins':'6b2b7c240463b3f6b07ef71f','Task Analysis':'6b2b7e5612653931378f7077'}
for n,p in P.items():
    d=json.load(open(f'page_{p}.json')); d=d.get('data',d)
    print('=====',n)
    for c in d['components']:
        if str(c['type'])!='1':
            if str(c['type'])=='5': print('  view component', c.get('title'), rd(json.dumps({k:c.get(k) for k in('value','viewId')}) ), json.dumps(c.get('config'),ensure_ascii=False)[:300], c.get('viewId'))
            else: print('  component type',c['type'], str(c.get('value'))[:60]); 
            continue
        r=subprocess.run(['hap','--profile','nocoly','--json','worksheet','chart','get',c['value'],'--page-id',p],capture_output=True,text=True)
        try: g=json.loads(r.stdout)
        except Exception: print('ERR',c['name'],r.stderr[:200]); continue
        g=g.get('data',g); json.dump(g,open(f"chart_{c['value']}.json",'w'))
        ex={'app':rd(g.get('appId')),'view':rd(g.get('viewId') or ''),'x':rd(json.dumps({k:(g.get('xaxes') or {}).get(k) for k in('controlId','controlName','particleSizeType','sortType','emptyType')},ensure_ascii=False)),
            'y':rd(json.dumps([{k:y.get(k) for k in('controlId','controlName','rename','normType','controlType','emptyShowType','magnitude','ydot')} for y in g.get('yaxisList') or []],ensure_ascii=False)),
            'split':rd((g.get('split') or {}).get('controlId') or ''),'splitId':g.get('splitId'),'pivot':rd(json.dumps({k:[(a.get('controlId'),a.get('particleSizeType')) for a in ((g.get('pivotTable') or {}).get(k) or [])] for k in('lines','columns')},ensure_ascii=False)),
            'formulas':rd(json.dumps(g.get('formulas') or [],ensure_ascii=False))[:300],'filter':rd(json.dumps(g.get('filter') or {},ensure_ascii=False))[:1500]}
        print('  *',c['name'],'type',g.get('reportType')); 
        for k,v in ex.items():
            if v not in('','[]','{}',None): print('      ',k,':',v[:1300])
