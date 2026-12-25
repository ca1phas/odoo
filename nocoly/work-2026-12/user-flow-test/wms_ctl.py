import json,sys,os
menu=json.load(open('snap/menu.json')); ids={x['name']:x['id'] for x in menu if x.get('type')==0}; nm={v:k for k,v in ids.items()}
ctl={}
for f in os.listdir('snap/ws'):
    for c in json.load(open('snap/ws/'+f))['info']['template']['controls']: ctl[c['controlId']]=c['controlName']
ws=sys.argv[1]; want=[x for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
d=json.load(open(f'snap/ws/{ids[ws]}.json'))
def deep(o):
    if isinstance(o,str):
        for k,v in ctl.items():
            if k in o: o=o.replace(k,v)
    return o
for c in d['info']['template']['controls']:
    if want and c['controlName'] not in want: continue
    a=c.get('advancedSetting') or {}
    keep={k:v for k,v in a.items() if v not in ('','[]','0',None) and k in ('defsource','defaultfunc','filters','dynamicsrc','min','max','allowcancel','showtype','allowadd','allowlink','searchfilters','covertitle','resultfilters','enumDefault2','chooserange','hidetitle')}
    print(f"- {c['controlName']} [{c['type']}] id={c['controlId']} perm={c.get('fieldPermission')} req={c.get('required')} ds={nm.get(c.get('dataSource'),'')} default={c.get('default') or ''} hint={(c.get('desc') or '')[:160]!r}")
    for k,v in keep.items(): print('      ',k,':',deep(str(v))[:700])
