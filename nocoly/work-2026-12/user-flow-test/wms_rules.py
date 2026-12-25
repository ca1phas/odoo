import json,sys,os
menu=json.load(open('snap/menu.json')); ids={x['name']:x['id'] for x in menu if x.get('type')==0}
ctl={}; opt={}
for f in os.listdir('snap/ws'):
    for c in json.load(open('snap/ws/'+f))['info']['template']['controls']:
        ctl[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opt[o['key']]=o['value']
FT={1:'contains',2:'is',3:'starts',6:'is not',7:'EMPTY',8:'NOT EMPTY',13:'>',14:'>=',15:'<',16:'<=',24:'rel is',25:'rel is not',33:'date <',34:'date >',35:'date <=',36:'date >=',51:'in',52:'not in'}
IT={1:'SHOW',2:'HIDE',3:'EDITABLE',4:'READONLY',5:'REQUIRE',6:'ERROR',7:'LOCK',8:'SET'}
def fs(fl):
    out=[]
    for i,x in enumerate(fl or []):
        j='' if i==0 else (' AND ' if x.get('spliceType',1)==1 else ' OR ')
        if x.get('isGroup') or x.get('groupFilters'): out.append(j+'('+fs(x['groupFilters'])+')'); continue
        v=[opt.get(k,k) for k in (x.get('values') or [])] or x.get('value')
        dy=[ctl.get(d.get('cid'),d.get('cid') or d.get('staticValue')) for d in x.get('dynamicSource') or []]
        out.append(j+f"{ctl.get(x['controlId'],x['controlId'])} {FT.get(x['filterType'],x['filterType'])} {v if v not in ('',[]) else ''}{dy or ''}")
    return ''.join(out)
for n in sys.argv[1].split(','):
    d=json.load(open(f'snap/ws/{ids[n]}.json'))
    print('##',n, 'indexes/switch-off:', [s.get('type') for s in d['info'].get('switches') or [] if not s.get('state')])
    for r in d['info'].get('rules') or []:
        if r.get('disabled'): continue
        its=[]
        for it in r.get('ruleItems') or []:
            its.append(f"{IT.get(it.get('type'),it.get('type'))} {[ctl.get(c.get('controlId'),c.get('controlId')) for c in it.get('controls') or []]} {it.get('message') or ''}")
        print(f"- {r['name']} [{r['ruleId']}] type={r.get('type')} check={r.get('checkType')} WHEN {fs(r.get('filters'))} THEN {' ; '.join(its)}"[:1200])
