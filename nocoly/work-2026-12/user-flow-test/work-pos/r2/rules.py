import sys; sys.path.insert(0,'.')
from fixlib import *
for n in sys.argv[1:]:
    w=Sheet(n,'POS-B11','pos2')
    r=s.api_call('Worksheet','GetControlRules',{'worksheetId':w.id,'type':1}); d=r if isinstance(r,list) else r.get('data',r)
    print('==',n,w.id)
    if n not in('POS Orders',):
        for c in w.controls:
            a=c.get('advancedSetting') or {}
            print(c['controlId'],c['type'],c['controlName'],c.get('fieldPermission'),(str(c.get('dataSource'))+' '+str(c.get('sourceControlId'))+' '+str(a.get('filters') or '')[:200]) if c['type'] in(30,31,37,53) else '', 'min='+str(a.get('min')) if a.get('min') and c['type'] in (6,8) else '')
    nm={c['controlId']:c['controlName'] for c in w.controls}
    for x in d: print('RULE',x['ruleId'],x['name'],'t',x['type'],'chk',x.get('checkType'),'off' if x.get('disabled') else 'on',' OR '.join(' & '.join(f"{nm.get(f.get('controlId'),f.get('controlId'))}#{f.get('filterType')} {f.get('value') or f.get('values')}" for f in (g.get('groupFilters') or [g])) for g in x['filters'])[:300], [(i.get('type'),i.get('message')) for i in x['ruleItems']])
