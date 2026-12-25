import sys; sys.path.insert(0,'.')
from fixlib import *
for ws in sys.argv[1:]:
    w=Sheet(ws); print('##',ws,w.version)
    for c in sorted(w.controls,key=lambda c:(c.get('sectionId') or '',c['row'],c['col'])): print(c['controlId'],c['controlName'],'|t',c['type'],c.get('alias'),'|p',c.get('fieldPermission'),'r' if c.get('required') else '',c['row'],c['col'],c['size'],(c.get('sectionId')or'')[-4:],'|ds',(c.get('dataSource') or '')[:60],'e',c.get('enumDefault'),c.get('sourceControlId') or '')
