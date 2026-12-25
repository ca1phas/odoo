# read-only: every role as the app's own Roles page reads it (AppManagement/GetRoleDetail), saved for offline comparison
from hap_cli.core import role as r
from hap_cli.core.session import Session
import json,concurrent.futures as cf,os
APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
from roles import roles
R=roles(); ids={n:d['id'] for n,d in R.items()}
os.makedirs('rolemodels',exist_ok=True)
def one(n):
    s=Session.load('nocoly'); m=r.get_role_detail(s,APP,ids[n]); json.dump(m,open(f'rolemodels/{ids[n]}.json','w'),ensure_ascii=False); return n,m.get('name'),len(m.get('sheets') or [])
with cf.ThreadPoolExecutor(6) as ex:
    for x in ex.map(one,list(ids)): print(x)
