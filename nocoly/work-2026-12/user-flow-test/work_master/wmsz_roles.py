import sys,glob,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
r=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP}); r=r if isinstance(r,list) else r.get('roles') or r.get('data') or r
import concurrent.futures as cf,os
D=UAT+'/work_master/wmsz_live'; os.makedirs(D,exist_ok=True)
def one(x):
    i=x.get('roleId') or x.get('id'); m=model(i); json.dump(m,open(f'{D}/{i}.json','w'),ensure_ascii=False); return m['name'],len(m['sheets'])
with cf.ThreadPoolExecutor(6) as ex: print(len(list(ex.map(one,r))),'roles read')
