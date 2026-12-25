import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
import concurrent.futures as cf
print([n for n in dir(R_) if 'role' in n.lower()])
r=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP})
r=r if isinstance(r,list) else r.get('roles') or r.get('data') or r
json.dump([{'name':x['name'],'roleId':x['roleId'],'users':x.get('users')} for x in r],open(UAT+'/work_master/rolelist.json','w'),ensure_ascii=False)
print(len(r),[x['name'] for x in r])
