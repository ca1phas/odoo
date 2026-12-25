import sys; sys.path.insert(0,'.')
from fixlib import *
for n in ('POS Orders','POS Order Lines','POS Payments'):
    w=Sheet(n,'POS-B11','pos2')
    print('=====',n,w.id if hasattr(w,'id') else '')
    for c in w.controls:
        a=c.get('advancedSetting') or {}
        x=''
        if c['type'] in (30,31,37): x=json.dumps({k:c.get(k) for k in('dataSource','sourceControlId','enumDefault')})+' '+str(a.get('filters',''))[:400]+' '+str(a.get('defaultfunc',''))[:200]
        print(c['controlId'][-6:],c['type'],c['controlName'],c.get('alias'),c.get('fieldPermission'),c.get('enumDefault') if c['type']==29 else '',(c.get('row'),c.get('col'),c.get('size'),(c.get('sectionId') or '')[-6:]),x)
    for r in w.rules: print('RULE',r.get('ruleId'),r.get('name'),'type',r.get('type'),'chk',r.get('checkType'),'off' if r.get('disabled') else '',json.dumps(r.get('filters'),ensure_ascii=False)[:500])
