#!/usr/bin/env python3
import json,sys
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
menu=json.load(open(f'{R}/snap/menu.json')); byname={m['name']:m['id'] for m in menu if m['type']==0}
OPS={1:'contains',2:'=',6:'≠',7:'empty',8:'not empty',13:'>',14:'>=',15:'<',16:'<=',17:'date is',24:'rel is',33:'date >',34:'date >=',35:'date <',36:'date <=',51:'in',52:'not in'}
VT={0:'table',1:'board',2:'hierarchy',3:'gallery',4:'calendar',5:'gantt',6:'detail',7:'map',8:'resource'}
for n in sys.argv[1].split(','):
    d=json.load(open(f'{R}/snap/ws/{byname[n]}.json')); cs={c['controlId']:c for c in d['info']['template']['controls']}
    nm=lambda i:cs.get(i,{}).get('controlName',{'ctime':'Created','utime':'Modified','ownerid':'Owner','caid':'Creator'}.get(i,i))
    def val(f):
        vs=f.get('values') or ([f['value']] if f.get('value') not in (None,'') else [])
        o={x['key']:x['value'] for x in (cs.get(f['controlId'],{}).get('options') or [])}
        return [o.get(v,v) if isinstance(v,str) else v for v in vs]+['['+nm(ds.get('cid') or '')+']' for ds in f.get('dynamicSource') or []]
    def filt(fs):
        s=''
        for i,f in enumerate(fs or []):
            p='('+filt(f['groupFilters'])+')' if f.get('groupFilters') else f"{nm(f['controlId'])} {OPS.get(f.get('filterType'),f.get('filterType'))} {val(f) or ''} {f.get('dateRange') or ''}"
            s+=p+((' OR ' if f.get('spliceType')==2 else ' AND ') if i<len(fs)-1 else '')
        return s
    print('==',n, '| switches off:', [s for s in (d['info'].get('switches') or []) if not s.get('state')][:0])
    for v in d['info']['views']:
        print(' *',v['name'],'|',VT.get(v['viewType'],v['viewType']),'| filter:',filt(v.get('filters')) or '-','| sort',[ (nm(s['controlId']),'asc' if s.get('isAsc') else 'desc') for s in v.get('moreSort') or []], '| group', nm(v.get('viewControl') or '') )
