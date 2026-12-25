import json,sys
menu=json.load(open('snap/menu.json'))
ids={x['name']:x['id'] for x in menu if x.get('type')==0}
names=sys.argv[1].split(',')
ctl={}; opt={}
import os
for f in os.listdir('snap/ws'):
    for c in json.load(open('snap/ws/'+f))['info']['template']['controls']:
        ctl[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opt[(c['controlId'],o['key'])]=o['value']; opt[o['key']]=o['value']
FT={1:'contains',2:'is',3:'starts',6:'is not',7:'EMPTY',8:'NOT EMPTY',11:'between',13:'>',14:'>=',15:'<',16:'<=',17:'date is',24:'rel is',25:'rel is not',33:'date <',34:'date >',51:'in',52:'not in'}
def fs(fl):
    out=[]
    for i,x in enumerate(fl or []):
        j='' if i==0 else (' AND ' if x.get('spliceType',1)==1 else ' OR ')
        if x.get('isGroup') or x.get('groupFilters'): out.append(j+'('+fs(x['groupFilters'])+')'); continue
        v=[opt.get((x['controlId'],k),opt.get(k,k)) for k in (x.get('values') or [])] or x.get('value')
        dy=[ctl.get(d.get('cid'),d.get('cid') or d.get('staticValue')) for d in x.get('dynamicSource') or []]
        out.append(j+f"{ctl.get(x['controlId'],x['controlId'])} {FT.get(x['filterType'],x['filterType'])} {v if v not in ('',[]) else ''}{dy or ''}")
    return ''.join(out)
for n in names:
    d=json.load(open(f'snap/ws/{ids[n]}.json')); views={v['viewId']:v['name'] for v in d['info']['views']}
    print('##',n)
    for b in d['btns']:
        print(f"- {b['name']} [{b['btnId']}] click={b['clickType']} batch={b.get('isBatch')} write={b.get('writeType')}/{b.get('writeObject')} views={'all' if b['isAllView'] else [views.get(x,x) for x in b['displayViews']]} confirm={b.get('enableConfirm')} | {b.get('confirmMsg','')[:200]} | WHEN {fs(b['filters'])}")
        if b.get('writeControls'): print('     fills: '+', '.join(ctl.get(w['controlId'],w['controlId'])+('*' if w.get('type')==3 else '(ro)' if w.get('type')==1 else '') for w in b['writeControls']))
