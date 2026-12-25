# the app's own picker conditions on the stage fields, and the fields of the stage worksheets
import json,sys
S='/tmp/claude-0/s/904649822862/scratchpad/uat/snap/'
menu={m['name']:m['id'] for m in json.load(open(S+'menu.json')) if m['type']==0}
names={v:k for k,v in menu.items()}
def ws(n): return json.load(open(S+'ws/'+menu[n]+'.json'))['info']['template']['controls']
for n,f in [('Tasks','Stage'),('Applicants','Stage'),('Leads','Stage'),('Projects','Stage'),('Personal Stages','Stage'),('Orders','Stage'),('Repair Orders','Stage'),('Maintenance Requests','Stage')]:
    if n not in menu: print(n,'no such worksheet'); continue
    cs=ws(n); by={c['controlId']:c for c in cs}
    for c in cs:
        if c['controlName']!=f: continue
        a=c.get('advancedSetting') or {}; t=names.get(c.get('dataSource'),''); print('==',n,f,'type',c['type'],'->',t,'perm',c.get('fieldPermission'),'multi',c.get('enumDefault'))
        fl=json.loads(a.get('filters') or '[]')
        tb={x['controlId']:x['controlName'] for x in ws(t)} if t else {}
        def show(l,ind='   '):
            for x in l:
                if x.get('groupFilters'): print(ind+'group',x.get('spliceType')); show(x['groupFilters'],ind+'   '); continue
                ds=[(d.get('cid'),by.get(d.get('cid'),{}).get('controlName'),d.get('rcid')) for d in (x.get('dynamicSource') or [])]
                print(ind+'filter',tb.get(x['controlId'],x['controlId']),'type',x.get('filterType'),'values',x.get('values'),'dyn',ds,'splice',x.get('spliceType'))
        show(fl)
        if t: print('   fields of',t,':',[(x['controlName'],x['type'],x.get('enumDefault')) for x in ws(t) if x['controlName'] not in ('',) and x['type'] not in (22,52)][:22])
