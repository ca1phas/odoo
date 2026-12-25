import json,sys
menu=json.load(open('snap/menu.json'))
for w in sys.argv[1:]:
    m=[x for x in menu if x['type']==0 and x['name']==w]
    for x in m:
        d=json.load(open('snap/ws/%s.json'%x['id'])); cs=d['info']['template']['controls']
        print('##',w,x['id'],'views:',[v['name'] for v in d['info']['views']][:6]); print(' | '.join('%s:%s:%s'%(c['controlName'],c['type'],c.get('fieldPermission') or '') for c in cs if c['type'] not in(22,52,10010)))
        print('BTN',[b['name'] for b in d.get('btns',[])])
