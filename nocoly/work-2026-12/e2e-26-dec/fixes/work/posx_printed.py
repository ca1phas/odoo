"""the helper fields of the printed receipt, with their formulas in names (only reads)"""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
for sheet in ('POS Order Lines','POS Orders'):
    w=Sheet(sheet,'E2E-POS-B10','posx'); names={c['controlId']:c['controlName'] for c in w.controls}
    say('==',sheet,w.id,'version',w.version)
    for c in w.controls:
        if not c['controlName'].startswith('Printed') and c['controlName'] not in ('Total (Tax Incl.)','Subtotal (Tax Excl.)','Tax Amount','Tax rate in the price (%)'): continue
        f=c.get('dataSource') or ''; a=c.get('advancedSetting') or {}; fn=a.get('defaultfunc') or ''
        nm=lambda t: re.sub(r'\$([0-9a-f]{24})\$?',lambda m:'<'+names.get(m[1],m[1])+'>',str(t))
        say('-',c['controlName'],c['controlId'],'type',c['type'],'|',nm(f)[:900],'|',nm(fn)[:1200])
