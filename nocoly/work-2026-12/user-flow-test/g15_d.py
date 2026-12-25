from fixlib import *
exec(open('r5_new.py').read().split('def finish')[0].split("LANE='service'")[1])
LANE='crm'
f=mk(open('g15b.id').read().strip(),'CRM-G15'); f.added=set(f.nodes)
f.remove('Has it a sales team?'); f.show()
