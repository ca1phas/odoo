import json,sys,os
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
names={};opts={}
for f in os.listdir(f'{R}/snap/ws'):
    d=json.load(open(f'{R}/snap/ws/{f}'))
    for c in d['info']['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opts[o['key']]=o['value']
FT={0:'?',1:'contains',2:'is',3:'starts',4:'ends',5:'not contains',6:'is not',7:'EMPTY',8:'NOT EMPTY',9:'not start',10:'not end',11:'between',12:'not between',13:'>',14:'>=',15:'<',16:'<=',17:'date is',18:'date not',24:'is rec',25:'is not rec',26:'is one of',31:'>?',32:'rel empty',33:'date>',34:'date>=',35:'date<',36:'date<=',37:'>date',50:'array eq',51:'sel is'}
def val(v):
    if isinstance(v,str):
        try: v=json.loads(v)
        except Exception: return opts.get(v,v)
    if isinstance(v,list): return [val(x) for x in v]
    if isinstance(v,dict): return v.get('name') or v.get('rowid') or v
    return opts.get(v,v)
def cond(fs):
    out=[]
    for f in fs or []:
        if f.get('isGroup'):
            out.append(('AND' if f['spliceType']==1 else 'OR',f"({cond(f['groupFilters'])})")); continue
        vs=[val(x) for x in f.get('values') or []] or ([f['value']] if f.get('value') else [])
        dy=[names.get(x.get('cid'),x.get('cid')) for x in f.get('dynamicSource') or []]
        out.append(('AND' if f['spliceType']==1 else 'OR',f"{names.get(f['controlId'],f['controlId'])} {FT.get(f['filterType'],f['filterType'])} {vs or ''}{(' field '+str(dy)) if dy else ''}{(' min '+f['minValue']) if f.get('minValue') else ''}{(' max '+f['maxValue']) if f.get('maxValue') else ''}".strip()))
    s=''
    for i,(j,t) in enumerate(out): s+=(t if i==0 else f" {out[i-1][0]} {t}")
    return s
RT={1:'show',2:'hide',3:'editable',4:'readonly',5:'require',6:'ERROR',7:'lock',8:'unlock'}
if __name__=='__main__':
    for w in sys.argv[1:]:
        d=json.load(open(f'{R}/snap/ws/{w}.json')); i=d['info']
        print('#####',i.get('name') or d['menu']['name'])
        vn={v['viewId']:v['name'] for v in i.get('views') or []}
        for b in d['btns']:
            adv=b.get('advancedSetting') or {}
            dv=[vn.get(x,x) for x in json.loads(adv.get('detailviews') or '[]')]; lv=[vn.get(x,x) for x in json.loads(adv.get('listviews') or '[]')]
            wc=[(names.get(c['controlId'],c['controlId']),{1:'ro',2:'edit',3:'req'}.get(c.get('type'),c.get('type'))) for c in b.get('writeControls') or []]
            print(f"BTN {b['name']} [{b['btnId']}] status={b['status']} show={b['showType']} click={b['clickType']} allview={b['isAllView']} detail={dv} list={lv} batch={b.get('isBatch')} confirm={b.get('confirmMsg')!r} fields={wc}\n     IF {cond(b.get('filters'))}")
        for r in i.get('rules') or []:
            its=[]
            for it in r.get('ruleItems') or []:
                cs=[]
                for c in it.get('controls') or []:
                    ch=[names.get(x,x) for x in c.get('childControlIds') or []]
                    cs.append(names.get(c['controlId'],c['controlId'])+(f"›{ch}" if ch else ''))
                its.append(f"{RT.get(it['type'],it['type'])} {cs} {it.get('message') or ''}")
            print(f"RULE {'[off] ' if r.get('disabled') else ''}{r['name']} type={r.get('type')} check={r.get('checkType')} IF {cond(r.get('filters'))} THEN {'; '.join(its)}")
