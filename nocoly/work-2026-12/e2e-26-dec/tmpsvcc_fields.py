import json,glob,sys
want={}
for a in sys.argv[1:]:
    w,_,f=a.partition(':'); want[w]=f.split(',') if f else None
for f in glob.glob('snap/ws/*.json'):
    d=json.load(open(f)); n=d['info']['name']
    if n in want:
        t=d['info'].get('template') or {}; cs=t.get('controls') or d['info'].get('controls') or []
        print('##',n,d['info']['worksheetId'],'views',[v.get('name') for v in (d['info'].get('views') or [])],'btns',[(b.get('name'),b.get('btnId') or b.get('id')) for b in d['btns']])
        for c in cs:
            if want[n] is None or c['controlName'] in want[n]:
                a=c.get('advancedSetting') or {}
                print('  ',c['controlName'],'t',c['type'],c.get('fieldPermission'),'req' if c.get('required') else '',str(a.get('defsource') or a.get('defaultfunc') or '')[:100],c['controlId'][-6:], (c.get('dataSource') or '')[:26])
