import json,sys
m={x['name']:x['id'] for x in json.load(open('snap/menu.json'))}
for n in sys.argv[1:]:
    if n not in m: print(n,'?',[k for k in m if n.split()[0] in k]); continue
    d=json.load(open(f'snap/ws/{m[n]}.json')); i=d['info']; c=(i.get('template') or {}).get('controls') or i.get('controls') or []
    print('##',n,'F:',' | '.join(x['controlName'] for x in c)); print('  V:',' | '.join(v['name'] for v in i.get('views',[])))
    b=d['btns']; print('  B:',' | '.join(x['name'] for x in b) if isinstance(b,list) else '')
