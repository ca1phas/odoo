import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for n in sys.argv[1:]:
    w=Sheet(n); i=w.info(); i=i.get('data',i)
    print('==',n,w.id)
    for c in w.ctl if hasattr(w,'ctl') else i['template']['controls'] if i.get('template') else []:
        print(c['controlId'],c['type'],c['controlName'],c.get('fieldPermission'),c.get('row'),c.get('col'),c.get('size'),(c.get('sectionId') or '')[-6:],c.get('dataSource') or '')
    for v in w.views(): print('V',v['name'],v['viewId'],v['viewType'],json.dumps([ (f.get('controlId')[-4:],f.get('filterType'),f.get('values'),[(g['controlId'][-4:],g['filterType'],g.get('values')) for g in f.get('groupFilters') or []]) for f in v.get('filters') or []]))
    for r in w.rules(): print('R',r['name'],r['type'],r['disabled'])
