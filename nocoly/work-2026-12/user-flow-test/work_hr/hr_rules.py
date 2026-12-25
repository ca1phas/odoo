#!/usr/bin/env python3
"""print business rules of a worksheet from the snapshot, readable"""
import json,sys,os
R='/tmp/claude-0/s/904649822862/scratchpad/uat'
menu=json.load(open(f'{R}/snap/menu.json'))
byname={m['name']:m['id'] for m in menu if m['type']==0}
OPS={1:'contains',2:'=',6:'≠',7:'empty',8:'not empty',13:'<=',14:'<',11:'between',15:'>',16:'>=',17:'date is',18:'date is not',24:'rel is',25:'rel is not',28:'rel is (field)',33:'date >',34:'date >=',35:'date <',36:'date <='}
TYPES={1:'SHOW',2:'HIDE',3:'EDITABLE',4:'READONLY',5:'REQUIRED',6:'ERROR',7:'LOCK',8:'UNLOCK'}
for n in sys.argv[1].split(','):
    d=json.load(open(f'{R}/snap/ws/{byname[n]}.json')); cs={c['controlId']:c for c in d['info']['template']['controls']}
    nm=lambda i:cs.get(i,{}).get('controlName',i)
    def val(c,f):
        vs=f.get('values') or ([f['value']] if f.get('value') not in (None,'') else [])
        o={x['key']:x['value'] for x in (cs.get(f['controlId'],{}).get('options') or [])}
        out=[o.get(v,v) if isinstance(v,str) else v for v in vs]
        for ds in f.get('dynamicSource') or []: out.append('['+nm(ds.get('cid') or '')+']')
        return out
    def filt(fs):
        parts=[]
        for f in fs:
            if f.get('groupFilters'): parts.append(('('+filt(f['groupFilters'])+')', f.get('spliceType')))
            else: parts.append((f"{nm(f['controlId'])} {OPS.get(f.get('filterType'),f.get('filterType'))} {val(None,f) or ''}".strip(), f.get('spliceType')))
        s=''
        for i,(p,sp) in enumerate(parts): s+=p+((' OR ' if sp==2 else ' AND ') if i<len(parts)-1 else '')
        return s
    print('==',n)
    for r in d['info'].get('rules') or []:
        if r.get('disabled'): continue
        acts=[]
        for it in r.get('ruleItems') or []:
            t=[nm(c.get('controlId'))+('>'+','.join(c['childControlIds']) if c.get('childControlIds') else '') for c in it.get('controls') or []]
            acts.append(TYPES.get(it['type'],it['type'])+' '+', '.join(t)+(f" «{it['message']}»" if it.get('message') else ''))
        print(' *',r['name'],'| type',r.get('type'),'| server' if r.get('checkType') in (1,2) and r.get('type')==1 else '','| WHEN',filt(r.get('filters') or []),'| THEN',' ; '.join(acts)[:700], '| checkType',r.get('checkType'),'hint',r.get('hintType'))
