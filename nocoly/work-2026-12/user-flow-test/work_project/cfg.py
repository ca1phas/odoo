import json,os,sys,re
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws'
D={}; names={}; opt={}; wsn={}
for f in os.listdir(R):
    d=json.load(open(f'{R}/{f}')); i=d['info']; D[i['name']]=d; wsn[f[:-5]]=i['name']
    for c in i['template']['controls']:
        names[c['controlId']]=c['controlName']
        for o in c.get('options') or []: opt[o['key']]=o['value']
def rd(t):
    t=str(t)
    t=re.sub(r'\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b',lambda m:opt.get(m.group(),m.group()),t)
    return re.sub(r'\b[0-9a-f]{24}\b',lambda m:names.get(m.group()) or wsn.get(m.group()) or m.group(),t)
T={2:'text',3:'phone',6:'number',8:'money',9:'radio',10:'multi',11:'choice',14:'file',15:'date',16:'datetime',22:'div',26:'member',29:'rel',30:'lookup',31:'formula',33:'auto',34:'sub',36:'tick',37:'rollup',38:'datefx',41:'rich',42:'sign',49:'search',51:'relsearch',52:'section',53:'func',32:'textfx'}
def filt(fs):
    out=[]
    for f in fs or []:
        if f.get('groupFilters'): out.append('('+(' OR ' if f['groupFilters'][-1].get('spliceType')==2 else ' AND ').join(filt([g])[0] if filt([g]) else '' for g in f['groupFilters'])+')'+('|' if f.get('spliceType')==2 else ''))
        else:
            v=','.join(rd(x) for x in (f.get('values') or [f.get('value')]) if x) or ''
            ds=f.get('dynamicSource') or []
            if ds: v+='{'+','.join((d.get('rcid','') and rd(d['rcid'])+'.')+rd(d.get('cid','')) for d in ds)+'}'
            out.append(f"{rd(f.get('controlId'))} ft{f.get('filterType')} {v}")
    return out
skip={'ownerid','caid','ctime','utime','uaid','wfname','wfcuaids','wfcaid','wfctime','wfrtime','wfftime','wfcotime','wfdtime','wfstatus','rowid'}
for n in sys.argv[1:]:
    d=D[n]; i=d['info']; print(f"\n######## {n} {i.get('worksheetId')}")
    for c in sorted(i['template']['controls'],key=lambda c:(c.get('row',0),c.get('col',0))):
        if c['controlId'] in skip: continue
        a=c.get('advancedSetting') or {}; x=[]
        if c.get('required'): x.append('REQ')
        p=c.get('fieldPermission') or '111'
        if p!='111': x.append('perm='+p)
        if c.get('unique'): x.append('UNIQUE')
        if c['type'] in(29,34,30,37): x.append('->'+wsn.get(c.get('dataSource'),rd(c.get('dataSource')))+('' if c['type'] not in(30,37) else '.'+rd(c.get('sourceControlId'))))
        if c['type']==29: x.append('many' if c.get('enumDefault')==2 else 'one')
        if a.get('defsource'): x.append('def='+rd(a['defsource'])[:260])
        if a.get('defaultfunc'): x.append('func='+rd(a['defaultfunc'])[:300])
        if c['type'] in(31,53,38) and c.get('dataSource'): x.append('= '+rd(c['dataSource'])[:260])
        if a.get('filters') and a['filters'] not in('[]',''):
            try: x.append('FILTER '+' && '.join(filt(json.loads(a['filters'])))[:500])
            except Exception as e: x.append('FILTER? '+rd(a['filters'])[:300])
        for k in('min','max','allownew','allowlink','allowadd','allowcancel','allowdelete','allowsingle','searchrange'):
            if a.get(k) not in(None,''): x.append(f'{k}={a[k]}')
        if c.get('options'): x.append('['+' / '.join(o['value'] for o in c['options'] if not o.get('isDeleted'))+']')
        h=(c.get('hint') or '')+(' | desc: '+c['desc'] if c.get('desc') else '')
        print(f"  r{c.get('row')} {c['controlName']} «{c['controlId'][-4:]}» {T.get(c['type'],c['type'])} {' '.join(x)} {'~ '+h if h else ''}"[:900])
    print('  -- views'); 
    for v in i.get('views') or []:
        ex=[]
        if v.get('filters'): ex.append('FILTER '+' && '.join(filt(v['filters'])))
        print(f"  · {v['name']} {v['viewId']} type{v.get('viewType')} group={rd(v.get('viewControl') or '')} sort={rd(json.dumps([(s.get('controlId'),s.get('isAsc')) for s in (v.get('moreSort') or [])]))} {' '.join(ex)}"[:700], 'fast:' + ','.join(rd(f.get('controlId')) for f in v.get('fastFilters') or []) if v.get('fastFilters') else '')
    print('  -- rules')
    for r in i.get('rules') or d.get('rules') or []:
        its=[]
        for it in r.get('ruleItems') or []:
            its.append({1:'SHOW',2:'HIDE',3:'EDIT',4:'READONLY',5:'REQUIRE',6:'ERROR',7:'LOCK',8:'UNLOCK'}.get(it.get('type'),it.get('type')).__str__()+' '+','.join(rd(c.get('controlId'))+('('+'/'.join(rd(p) for p in c.get('childControlIds') or [])+')' if c.get('childControlIds') else '') for c in it.get('controls') or [])+(' «'+it.get('message')+'»' if it.get('message') else ''))
        print(f"  · {'OFF ' if r.get('disabled') else ''}{r['name']} {r['ruleId']} type{r.get('type')} check{r.get('checkType')} WHEN {' && '.join(filt(r.get('filters')))} THEN {'; '.join(its)}"[:900])
    print('  -- buttons')
    for b in d.get('btns') or []:
        print(f"  · {b['name']} {b['btnId']} click{b['clickType']} wt{b.get('writeType')} WHEN {' && '.join(filt(b.get('filters')))} FORM {', '.join(rd(w['controlId'])+{1:'(ro)',2:'',3:'*'}.get(w.get('type'),'')+('='+rd(w['defsource']) if w.get('defsource') else '') for w in b.get('writeControls') or [])} adds={rd(b.get('addRelationControl') or '')} confirm={b.get('confirmMsg')}"[:900])
    print('  -- switches', json.dumps(i.get('switches') or i.get('advancedSetting') or {},ensure_ascii=False)[:600])
