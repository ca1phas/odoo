import sys; from fixlib import *
w=Sheet(sys.argv[1]); 
for c in w.controls:
    if re.search(sys.argv[2],c['controlName']+' '+(c.get('alias') or ''),re.I): print(c['controlId'],c['type'],c['controlName'],'|',c.get('alias'),'|',c.get('fieldPermission'),(c.get('dataSource') or '')[:90],(c.get('sourceControlId') or ''),(c.get('desc') or '')[:80])
