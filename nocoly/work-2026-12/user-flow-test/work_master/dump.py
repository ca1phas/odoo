#!/usr/bin/env python3
"""Decode a worksheet's live snapshot: fields (defaults, required, unique, min/max, picker filters), rules, views, buttons, switches.
   dump.py <worksheet name or id> [fields|rules|views|btns|switches|all] [grep]"""
import json,sys,os,re
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap'
menu=json.load(open(f'{R}/menu.json')); byid={m['id']:m for m in menu}
names={}; opts={}; types={}
for f in os.listdir(f'{R}/ws'):
    d=json.load(open(f'{R}/ws/{f}'))
    for c in d['info']['template']['controls']:
        names[c['controlId']]=c['controlName']; types[c['controlId']]=c['type']
        opts[c['controlId']]={o['key']:o['value'] for o in c.get('options') or []}
OP={1:'contains',2:'=',3:'starts with',4:'ends with',5:'not contains',6:'!=',7:'is empty',8:'not empty',9:'not start',10:'not end',11:'between',12:'not between',13:'>',14:'>=',15:'<',16:'<=',17:'date=',18:'date!=',24:'is one of(rel)',25:'is not(rel)',26:'eq account',27:'ne account',28:'date>',29:'date>=',30:'date<',31:'date<=',33:'after',34:'on/after',35:'before',36:'on/before',51:'any of',52:'none of',41:'belongs'}
def val(f):
    cid=f['controlId']; o=opts.get(cid,{}); vs=f.get('values') or ([f['value']] if f.get('value') not in ('',None) else [])
    out=[]
    for v in vs:
        if isinstance(v,str) and v.startswith('{'):
            try: v=json.loads(v).get('name',v)
            except Exception: pass
        out.append(str(o.get(v,v)))
    for y in f.get('dynamicSource') or []:
        out.append('['+(names.get(y.get('cid'),y.get('cid') or '?'))+(' of '+y['rcid'] if y.get('rcid') else '')+']')
    if f.get('minValue') or f.get('maxValue'): out.append(f"{f.get('minValue')}..{f.get('maxValue')}")
    return ', '.join(out)
def cond(fs):
    s=''
    for k,f in enumerate(fs or []):
        j='' if k==0 else (' AND ' if fs[k-1].get('spliceType')==1 else ' OR ')
        if f.get('isGroup') or f.get('groupFilters'): s+=j+'('+cond(f['groupFilters'])+')'
        else:
            cid=f['controlId']; s+=j+f"{names.get(cid,cid)} {OP.get(f['filterType'],f['filterType'])} {val(f)}".rstrip()
    return s
IT={1:'show',2:'hide',3:'editable',4:'read-only',5:'required',6:'ERROR',7:'read-only all',8:'lock?'}
def load(q):
    h=[m for m in menu if m['type']==0 and q in (m['id'],m['name'])]
    if not h: sys.exit('no such worksheet '+q)
    return h[0],json.load(open(f"{R}/ws/{h[0]['id']}.json"))
def main():
    q=sys.argv[1]; what=sys.argv[2] if len(sys.argv)>2 else 'all'; g=sys.argv[3].lower() if len(sys.argv)>3 else ''
    m,d=load(q); i=d['info']; cs=i['template']['controls']; adv=lambda c,k:(c.get('advancedSetting') or {}).get(k,'')
    def P(s):
        if not g or g in s.lower(): print(s)
    if what in('all','fields'):
        print('== fields of',m['name'],m['id'])
        for c in sorted(cs,key=lambda c:(c.get('sectionId') or '',c['row'],c['col'])):
            a=c.get('advancedSetting') or {}; x=[]
            if c.get('required'): x.append('REQUIRED')
            if c.get('unique') or a.get('uniqueType'): x.append('UNIQUE')
            if a.get('min') not in (None,''): x.append('min '+a['min'])
            if a.get('max') not in (None,''): x.append('max '+a['max'])
            if a.get('defsource') not in (None,'','[]'): 
                t=a['defsource']
                try:
                    j=json.loads(t); t=', '.join((names.get(z.get('cid'),z.get('cid')) if z.get('cid') else str(opts.get(c['controlId'],{}).get(z.get('staticValue'),z.get('staticValue')))) for z in j)
                except Exception: pass
                x.append('default '+t[:120])
            if a.get('defaultfunc'): x.append('default fn '+re.sub(r'\$([0-9a-f]{24})\$',lambda k:'$'+names.get(k.group(1),k.group(1))+'$',a['defaultfunc'])[:260])
            if c['type'] in(31,53,38): x.append('fx '+re.sub(r'\$([0-9a-f]{24})\$',lambda k:'$'+names.get(k.group(1),k.group(1))+'$',str(a.get('defaultfunc') or c.get('dataSource')))[:300])
            if c['type']==30: x.append('lookup of '+names.get(c.get('sourceControlId'),'?')+' via '+names.get((c.get('dataSource') or '').strip('$'),'?'))
            if c['type']==37: x.append('rollup '+str(c.get('enumDefault'))+' of '+names.get(c.get('sourceControlId'),'?')+' via '+names.get((c.get('dataSource') or '').strip('$'),'?')+(' where '+cond(json.loads(a['filters'])) if a.get('filters') not in (None,'','[]') else ''))
            if c['type'] in (29,34):
                x.append('-> '+(byid.get(c.get('dataSource')) or {}).get('name','?')+(' many' if c.get('enumDefault')==2 else ''))
                if a.get('filters') not in (None,'','[]'):
                    try: x.append('picker: '+cond(json.loads(a['filters'])))
                    except Exception as e: x.append('picker ? '+a['filters'][:200])
                if c.get('enumDefault2'): x.append('e2='+str(c['enumDefault2']))
                x.append('allowlink='+a.get('allowlink','')+' allowcancel='+a.get('allowcancel','')+' allowdelete='+a.get('allowdelete',''))
            if c.get('desc'): x.append('desc «'+c['desc'][:200]+'»')
            if c.get('hint'): x.append('hint «'+c['hint'][:80]+'»')
            P(f"{c['controlName']} [{c['type']}] {c.get('fieldPermission') or '111'} {c['controlId']} alias={c.get('alias')} "+' | '.join(x))
    if what in('all','rules'):
        print('== rules')
        for r in i.get('rules') or []:
            act=[]
            for it in r['ruleItems']:
                t=', '.join(names.get(k['controlId'],k['controlId'])+(('['+','.join(names.get(z,z) for z in k['childControlIds'])+']') if k.get('childControlIds') else '') for k in it.get('controls') or [])
                act.append(f"{IT.get(it['type'],it['type'])}: {t}"+(f" «{it['message']}»" if it.get('message') else ''))
            P(f"{'OFF ' if r.get('disabled') else ''}{r['name']} {r['ruleId']} [type {r['type']} check {r.get('checkType')}] WHEN {cond(r['filters'])} THEN {' ; '.join(act)}")
    if what in('all','views'):
        print('== views')
        for v in i.get('views') or []:
            a=v.get('advancedSetting') or {}
            P(f"{v['name']} {v['viewId']} type {v.get('viewType')} filter: {cond(v.get('filters'))} | sort {names.get(v.get('sortCid'),v.get('sortCid'))} | cols {', '.join(names.get(x,x) for x in (v.get('displayControls') or [])[:30])} | fast {', '.join(names.get(x['controlId'],x['controlId']) for x in v.get('fastFilters') or [])} | tabs(nav) {json.dumps(v.get('navGroup'))[:200]}")
    if what in('all','btns'):
        print('== buttons')
        for b in d.get('btns') or []:
            P(f"{b['name']} {b['btnId']} wf={b.get('workflowId')} type={b.get('workflowType')} write={b.get('writeObject')}/{b.get('writeType')} show={b.get('showType')} batch={b.get('isBatch')} disabled={b.get('disabled')} WHEN {cond(b.get('filters'))} | confirm «{b.get('confirmMsg') if b.get('enableConfirm') else ''}» | allviews={b.get('isAllView')} | desc {b.get('desc')} | writes {[ (names.get(w['controlId'],w['controlId']),w.get('type'),w.get('defsource','')[:120]) for w in b.get('writeControls') or []]}")
    if what in('all','switches'):
        print('== switches', 'allowAdd',i.get('allowAdd'))
        print(' '.join(f"{s['type']}:{'on' if s['state'] else 'OFF'}{'('+str(len(s.get('view') or []))+' views)' if s.get('view') else ''}" for s in sorted(i.get('switches') or [],key=lambda s:s['type'])))
main()
