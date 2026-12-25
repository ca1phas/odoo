import sys; sys.path.insert(0,'.')
from fixlib import *
for n in sys.argv[1:]:
    w=Sheet(n,'POS-B9','pos'); print('##',n,w.version)
    for c in sorted(w.controls,key=lambda c:(c.get('sectionId') or '',c['row'],c['col'])): print(c['controlId'],c['type'],c['controlName'],c.get('alias'),c['fieldPermission'],(c.get('sectionId') or '')[-5:],c['row'],c['col'],c['size'])
