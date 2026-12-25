import sys,json,subprocess,concurrent.futures as cf,random
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master'); sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from rl import *
l=json.loads(subprocess.run(['hap','--profile','nocoly','--json','app','role','list','-a',APP],capture_output=True,text=True).stdout); l=l.get('data',l) if isinstance(l,dict) else l; l=l.get('roles',l) if isinstance(l,dict) else l
ids={x['name']:x['id'] for x in l}; old=json.load(open('/tmp/claude-0/s/904649822862/scratchpad/nav/roles_1833.json')); names=list(old)
with cf.ThreadPoolExecutor(5) as ex: now=dict(zip(names,ex.map(lambda n:model(ids[n]),names)))
d={n:len(diff(old[n],now[n])) for n in names}; print('changed since 18:33:',{n:c for n,c in d.items() if c}); [print(n,list(diff(old[n],now[n]).items())[:6]) for n,c in d.items() if c]
json.dump(now,open('/tmp/claude-0/s/904649822862/scratchpad/nav/roles_live.json','w'),ensure_ascii=False); print('administrators',[len(x.get('accounts') or []) for x in l if x['name']=='管理员'])
