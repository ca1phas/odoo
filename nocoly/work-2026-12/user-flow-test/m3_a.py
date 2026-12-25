import sys,json
from fixlib import *
w=Sheet(sys.argv[1],'LOOK','mrp2')
for c in w.controls:
    a=c.get('advancedSetting') or {}
    print(c['controlName'],c['type'],c.get('fieldPermission'),c['controlId'][-4:],'r%s c%s s%s'%(c['row'],c['col'],c['size']),(c.get('sectionId') or '')[-4:],'req' if c.get('required') else '',c.get('dataSource','')[:30],json.dumps({k:v for k,v in a.items() if k in('defsource','defaultfunc','defaulttype','dynamicsrc')},ensure_ascii=False)[:260] if len(sys.argv)>2 else '')
