import sys
from fixlib import *
for ws,words in (('Milestones',None),('Products','service|track|create on|project|task|invoic|milest|repair'),('Order Lines','deliver|project|task|milest|product type|invoic|service|repair|track'),('Projects','status|template|order|mileston|billable'),('Tasks','order|template|milest|parent|sub|allocated|project')):
    w=Sheet(ws,'PRJ-B21','sales2')
    cs=w.controls
    if cs is None: print([k for k in w.__dict__]); break
    print('==',ws,len(cs))
    for c in cs:
        if words and not re.search(words,c['controlName'],re.I): continue
        o=[ (x['key'][:8],x['value']) for x in c.get('options') or [] if not x.get('isDeleted')]
        print(c['controlId'],c['type'],c['controlName'],'|',c.get('alias'),c['fieldPermission'],c.get('row'),c.get('col'),(c.get('sectionId') or '')[-6:],o or '', (c.get('dataSource') or '')[:30], (c.get('sourceControlId') or ''))
