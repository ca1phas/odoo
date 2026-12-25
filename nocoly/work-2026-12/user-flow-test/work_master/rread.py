import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
def one(n):
    ss=Session.load('nocoly')
    for k in range(4):
        try: return n,R_.get_role_detail(ss,APP,ids()[n])
        except Exception as e: err=e; time.sleep(2)
    return n,None
with cf.ThreadPoolExecutor(4) as ex: d=dict(ex.map(one,list(ids())))
json.dump(d,open(UAT+'/work_master/live/all.json','w'),ensure_ascii=False)
print(len(d),[n for n,v in d.items() if not v])
