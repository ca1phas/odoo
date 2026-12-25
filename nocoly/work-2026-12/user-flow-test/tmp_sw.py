import sys,json,time; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
w=ws_id('Analytic Distributions'); lock(w,'FIN-B14','main')
get=lambda: (lambda d: d.get('data',d) if isinstance(d,dict) else d)(s.api_call('Worksheet','GetSwitchPermit',{'worksheetId':w}))
b=get(); p=f'{FIX}/backup/{w}.switches.{time.strftime("%d%H%M%S")}.json'; json.dump(b,open(p,'w'))
new=[{**x,'state':False} for x in b if x['type'] in(24,26)]
r=s.api_call('Worksheet','BatchEditSwitch',{'worksheetId':w,'switchList':new}); print(str(r)[:100])
a=get(); print({x['type']:(x['state'],next(y['state'] for y in b if y['type']==x['type'])) for x in a if x!=next(y for y in b if y['type']==x['type'])})
change_log(kind='switch',id=w,name='Analytic Distributions',finding='FIN-B14',lane='main',what='batch edit and batch copy off, as on Invoices and Invoice Lines',before='state true',backup=os.path.basename(p)); unlock(w)
