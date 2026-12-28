import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from tax_wait import *
from hap_cli.core import workflow as _wf
u=json.load(open(P))['sub']; g=mk(u); m=g.id('Its product lines now')
if not g.det[m].get('execute'): g.set(m,{'execute':True})
print('goes on without lines:',g.det[m].get('execute')); ok,t=g.check()
if not ok: raise SystemExit('sub not valid '+t[:400])
if wf_info(u)['status']!=2: print('sub published',(_wf.publish(s,u,True) or {}).get('isPublish'))
# Confirm: the draft made by tax_wait.py build, compared with the copy taken then
b=f'{FIX}/backup/{sys.argv[1]}'; B=json.load(open(b)); f=mk(W); f.before=B['details']; f.info=B['info']; f.backup=b; f.lane='repair'
f.publish([SX],'Confirm waits until the taxes of a document saved a moment ago follow its fiscal position (only when that is not the one of the own country)')
