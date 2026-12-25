#!/usr/bin/env python3
"""Read-only printer of the snapshot config. cfg.py <worksheet name> buttons|rules|views|fields [grep]"""
import json, os, sys, re
R='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/ws'
ALL={}
NAMES={}; OPTS={}; WSN={}
for f in os.listdir(R):
    d=json.load(open(f'{R}/{f}')); i=d['info']; ALL[i['name']]=d; WSN[i['worksheetId']]=i['name']
    for c in i['template']['controls']:
        NAMES[c['controlId']]=c['controlName']
        for o in c.get('options') or []: OPTS[o['key']]=o['value']
NAMES.update({'rowid':'Record ID','ctime':'Created','utime':'Modified','ownerid':'Owner','caid':'Creator'})
OP={1:'contains/is one of',2:'is',3:'starts',4:'ends',5:'not contains',6:'is not',7:'EMPTY',8:'NOT EMPTY',9:'between',10:'not between',11:'>',12:'>=',13:'<',14:'<=',15:'on date',16:'not on date',17:'range',18:'not range',24:'rel is',25:'rel is not',26:'arr is',27:'arr not',28:'has all',31:'between',32:'not between',33:'>',34:'>=',35:'<',36:'<=',37:'date is',38:'date is not',39:'date>',40:'date>=',41:'date<',42:'date<=',51:'is exactly'}
def v(x):
    vals=x.get('values') or ([x['value']] if x.get('value') not in ('',None) else [])
    out=[]
    for a in vals:
        s=str(a)
        try:
            j=json.loads(s); 
            if isinstance(j,dict): s=j.get('name') or j.get('id') or s
        except Exception: pass
        out.append(OPTS.get(s,s))
    ds=x.get('dynamicSource') or []
    for y in ds: out.append('['+NAMES.get(y.get('cid'),y.get('cid') or '?')+(' of '+NAMES.get(y.get('rcid'),y.get('rcid')) if y.get('rcid') else '')+(' '+str(y.get('staticValue')) if y.get('staticValue') else '')+']')
    if x.get('minValue') or x.get('maxValue'): out.append(f"{x.get('minValue')}..{x.get('maxValue')}")
    if x.get('dateRange'): out.append('dateRange '+str(x['dateRange']))
    return ', '.join(out)
def cond(fs):
    if not fs: return ''
    parts=[]
    for n,x in enumerate(fs):
        if x.get('isGroup') or x.get('groupFilters'): t='('+cond(x['groupFilters'])+')'
        else:
            op=OP.get(x['filterType'],'op'+str(x['filterType']))
            t=f"{NAMES.get(x['controlId'],x['controlId'])} {op} {v(x)}".strip()
        parts.append(t)
        if n<len(fs)-1: parts.append('AND' if x.get('spliceType') in (1,0) else 'OR')
    return ' '.join(parts)
ACT={1:'SHOW',2:'HIDE',3:'EDITABLE',4:'READONLY',5:'REQUIRE',6:'ERROR',7:'LOCK RECORD',8:'?8'}
def main():
    ws,what=sys.argv[1],sys.argv[2]; g=sys.argv[3].lower() if len(sys.argv)>3 else ''
    d=ALL[ws]; i=d['info']
    if what=='buttons':
        for b in d['btns']:
            l=f"- {b['name']} [{b['btnId']}] clickType {b['clickType']} wfType {b.get('workflowType')} wf {b.get('workflowId') or '-'} batch {b.get('isBatch')} allViews {b.get('isAllView')} disabled {b.get('disabled')}\n    WHEN {cond(b.get('filters'))}\n    FORM {[NAMES.get(w['controlId'],w['controlId'])+'('+{1:'optional?',2:'editable',3:'required'}.get(w['type'],str(w['type']))+')' for w in b.get('writeControls') or []]}\n    confirm: {b.get('confirmMsg')}"
            if g in l.lower(): print(l)
    if what=='rules':
        for r in i.get('rules') or []:
            l=f"- {r['name']} [{r['ruleId']}] {'DISABLED ' if r['disabled'] else ''}type {r['type']} check {r.get('checkType')}\n    WHEN {cond(r['filters'])}\n"+'\n'.join('    THEN '+ACT.get(a['type'],str(a['type']))+' '+', '.join(NAMES.get(c['controlId'],c['controlId'])+(' > '+'/'.join(NAMES.get(q,q) for q in c['childControlIds']) if c.get('childControlIds') else '') for c in a['controls'])+(' «'+a['message']+'»' if a.get('message') else '') for a in r['ruleItems'])
            if g in l.lower(): print(l)
    if what=='views':
        for w in i['views']:
            print(f"- {w['name']} [{w['viewId']}] type {w['viewType']}\n    WHERE {cond(w.get('filters'))}\n    sort {[NAMES.get(m['controlId'],m['controlId'])+(' asc' if m.get('isAsc') else ' desc') for m in w.get('moreSort') or []]}\n    columns {[NAMES.get(c,c) for c in w.get('showControls') or []]}\n    quick filters {[NAMES.get(c['controlId'],c['controlId']) for c in w.get('fastFilters') or []]}\n    nav {json.dumps(w.get('navGroup'),ensure_ascii=False)[:400]}")
    if what=='fields':
        for c in sorted(i['template']['controls'],key=lambda c:(c.get('row',0),c.get('col',0))):
            a=c.get('advancedSetting') or {}
            l=f"- {c['controlName']} [{c['controlId']}] t{c['type']} perm {c.get('fieldPermission')} req {c.get('required')} uniq {c.get('unique')} src {WSN.get(c.get('dataSource'),c.get('dataSource'))} def {json.dumps(rep(a.get('defsource') or a.get('defaultfunc') or ''),ensure_ascii=False)[:500]} filt {cond(json.loads(a['filters'])) if a.get('filters') else ''} min {a.get('min')} max {a.get('max')} remark {(c.get('remark') or '')[:300]} desc {(c.get('desc') or c.get('hint') or '')[:300]}"
            if g in l.lower(): print(l)
def rep(s): return re.sub(r'\b[0-9a-f]{24}\b',lambda m:NAMES.get(m.group(),m.group()),s if isinstance(s,str) else json.dumps(s))
if __name__=='__main__': main()
