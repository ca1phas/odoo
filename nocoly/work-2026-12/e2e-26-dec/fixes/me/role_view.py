"""Look at the app as one role: role_view.py on "<role>" | off | state.   Only while nothing else uses the account."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
def call(m,a): r=s.api_call('AppManagement',m,a); return r.get('data') if isinstance(r,dict) and 'data' in r else r
def roles(): d=call('GetDebugRoles',{'appId':APP}); return d if isinstance(d,list) else d.get('roles',[])
def state():
    r=s.api_call('HomeApp','GetApp',{'appId':APP,'getSection':False}); d=r.get('data',r) if isinstance(r,dict) else r; return d.get('debugRole'),d.get('permissionType')
w=sys.argv[1]
if w=='on': i=[x.get('id') or x.get('roleId') for x in roles() if (x.get('name') or x.get('roleName'))==sys.argv[2]]; print(len(i),'role found;',call('SetDebugRoles',{'appId':APP,'roleIds':i}))
if w=='off': print('back:',call('SetDebugRoles',{'appId':APP,'roleIds':[]}))
print('state',state())
