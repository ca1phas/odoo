"""try one form of the sub-process on my own project: change, publish, run it through the workflow of the project's order line, read the run"""
from projectr_lib import *
from hap_cli.core import instance as inst
SUBP='6b2b7e6cfde3866cd8093728'; ITEM='6b2b3c36f628c04aa331301f'
P=json.load(open('state/E2E-PRJ-12.json'))['runs']['4']['p']
def last(w=SUBP,n=1):
    h=inst.get_history_list(s,w); r=h.get('data') if isinstance(h,dict) else h; r=r if isinstance(r,list) else (h.get('list') or []); return r[:n]
def go(p=P,wait=60):
    old=last()[0]; oid=old.get('id') or old.get('instanceId'); t0=time.time()
    r=subprocess.run(['hap','--profile','nocoly','workflow','trigger',ITEM,'-s',p],capture_output=True,text=True); say('trigger',r.returncode,(r.stdout+r.stderr).strip()[:160])
    while time.time()-t0<wait:
        x=last()[0]; i=x.get('id') or x.get('instanceId')
        if i!=oid:
            d=inst.get_history_detail(s,i)
            if d.get('status') not in (1,None): break
        time.sleep(2)
    else: say('no new run'); return
    say('run',i,'status',d.get('status'),d.get('title')); 
    for x in d.get('works') or []: say('   -',(x.get('flowNode') or {}).get('name'),'|',x.get('status'),str((x.get('instanceLog') or {}).get('causeMsg') or '')[:120])
    say(get('Projects',p,['Still to Invoice','Sales Order']))
