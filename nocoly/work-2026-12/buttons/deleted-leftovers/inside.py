"""what the workflows of the old Won, Create Bill and Email the Drivers contain, live.  Read only."""
import sys,json; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
for p in('6ab3475b789584ded34a29cf','6b1fa991406cffbe8aa21ec9','6b2b5a6cfde3866cd8ef14c3'):
    f=Flow.__new__(Flow); f.wid,f.finding,f.lane,f.added,f.replaced=p,'LOOK','dates',set(),set(); f.info=dict(name=''); f._read(); print('==',wf_info(p)['name'],len(f.nodes),'steps')
    for k,n in f.nodes.items():
        d=f.d(k); print('  ',n['type_name'],n['name'],'|',{'acts on':d.get('appId'),'action':d.get('actionId'),'writes':[(x.get('fieldId'),str(x.get('fieldValue'))[:50]) for x in d.get('fields') or [] if x.get('fieldValue') or x.get('fieldValueId')][:6],'calls':d.get('subProcessName')})
