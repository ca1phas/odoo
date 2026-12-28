import sys, json; sys.path.insert(0, '/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
T=[('Sessions','Counted by Method'),('Orders','Order Lines'),('Purchase Orders','Order Lines'),('Pricelists','Rules'),('Repair Orders','Parts'),('Repair Orders','Services'),('Invoices','Lines'),('Invoices','Items'),('Journals','Payment Methods'),('Fiscal Positions','Account Mapping'),('Payment Terms','Due Terms'),('Accrual Plans','Milestones'),('Activity Plans','Activities To Create')]
for w,t in T:
    s_=Sheet(w); c=[x for x in s_.controls if x['type']==34 and x['controlName']==t]
    for x in c:
        ch=Sheet(x['dataSource']); by={y['controlId']:y for y in ch.controls}; a=x.get('advancedSetting') or {}
        say(f"{w} › {t} perm {x.get('fieldPermission')} h5 {a.get('h5abstractids')!r}/{a.get('h5showtype')} :", ' | '.join(f"{by[i]['controlName']}{'' if (by[i].get('fieldPermission') or '111')[0]!='0' else '(hidden)'}" for i in x.get('showControls') or [] if i in by)[:420])
