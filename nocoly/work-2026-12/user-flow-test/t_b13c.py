from fixlib import *
from fixlib import s
from hap_cli.core import page as P
PID='6aba250de320fa9d4cd87cbd'; p=P.get_page(s,PID); assert p['version']==15
L={x['name']:x for c in p['components'] if c['type']==4 for x in c['button']['buttonList']}
for a,b in {'Delivery Methods':'Incoterms','Reminder Levels':'Productivity Losses','Rounding Methods':'Currencies','Reconciliation Models':'Operations','Industries':'Companies','Bank Accounts':'POS Payment Methods','Project Roles':'Maintenance Teams'}.items(): L[a]['config']=dict(L[b]['config']); print(a,L[b]['config']['icon'])
P.save_page(s,PID,version=15,components=p['components'],adjust_screen=p['adjustScreen'],url_params=p['urlParams'],config=p['config'],owner_app_id=APP)
print(P.get_page(s,PID)['version'])
