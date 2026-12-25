#!/usr/bin/env python3
import json,sys
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
menu=json.load(open(f'{R}/snap/menu.json')); byname={m['name']:m['id'] for m in menu if m['type']==0}
OPS={1:'contains',2:'=',6:'≠',7:'empty',8:'not empty',13:'>',14:'>=',15:'<',16:'<=',24:'rel is',33:'date >',34:'date >=',35:'date <',36:'date <='}
for n in sys.argv[1].split(','):
    d=json.load(open(f'{R}/snap/ws/{byname[n]}.json')); cs={c['controlId']:c for c in d['info']['template']['controls']}
    nm=lambda i:cs.get(i,{}).get('controlName',i)
    def val(f):
        vs=f.get('values') or ([f['value']] if f.get('value') not in (None,'') else [])
        o={x['key']:x['value'] for x in (cs.get(f['controlId'],{}).get('options') or [])}
        return [o.get(v,v) if isinstance(v,str) else v for v in vs]+['['+nm(ds.get('cid') or '')+']' for ds in f.get('dynamicSource') or []]
    def filt(fs):
        s=''
        for i,f in enumerate(fs):
            p='('+filt(f['groupFilters'])+')' if f.get('groupFilters') else f"{nm(f['controlId'])} {OPS.get(f.get('filterType'),f.get('filterType'))} {val(f) or ''}"
            s+=p+((' OR ' if f.get('spliceType')==2 else ' AND ') if i<len(fs)-1 else '')
        return s
    print('==',n)
    for b in d.get('btns') or []:
        print(' *',b.get('name'),'| enabled when',filt(b.get('filters') or []),'| confirm:',(b.get('confirmMsg') or '')[:80],'| allViews',b.get('isAllView'),'| views',len(b.get('displayViews') or []),'| form:',[ (nm(w['controlId']),w.get('type')) for w in (b.get('writeControls') or [])], '| clickType',b.get('clickType'),'writeType',b.get('writeType'),'writeObject',b.get('writeObject'),'rel',nm(b.get('relationControl') or '') or '', 'desc:',(b.get('desc') or '')[:140])
