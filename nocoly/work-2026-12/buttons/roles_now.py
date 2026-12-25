# the 30 roles as they are now
import sys,json,concurrent.futures as cf; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
old=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/nav/roles_live.json'))
r=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP}); r=r.get('data',r) if isinstance(r,dict) else r; L=[(x['roleId'],x['name']) for x in r]; print(len(L),'roles')
def one(a):
    for k in range(3):
        try: d=s.api_call('AppManagement','GetRoleDetail',{'appId':APP,'roleId':a[0]}); return a,d.get('data',d) if isinstance(d,dict) else d
        except Exception as e: err=str(e)
    return a,{'err':err[:120]}
with cf.ThreadPoolExecutor(4) as ex: G=dict((a[1],d) for a,d in ex.map(one,L))
print([n for n,d in G.items() if 'err' in d]); json.dump(G,open('/tmp/claude-0/s/904649822862/scratchpad/buttons/roles_now.json','w'),ensure_ascii=False); x=list(G.values())[1]; print(list(x)[:14],len(x.get('sheets') or [])); print([ (n,len(old.get(n,{}).get('sheets',[])),len(d.get('sheets') or [])) for n,d in G.items()][:4])
