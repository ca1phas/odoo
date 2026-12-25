import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
r=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP}); r=r if isinstance(r,list) else r.get('roles') or r.get('data') or r
for x in r:
    if x['name'] in('Member','Administrator'): print(x['name'],{k:(v if not isinstance(v,list) else [ (i.get('fullname') or i.get('fullName') or i.get('name') or str(i)[:80]) if isinstance(i,dict) else i for i in v]) for k,v in x.items() if v not in(None,[],'',False)})
D=json.load(open(UAT+'/work_master/live/all.json'))
import collections; print('general', {n:[D[n][k]['enable'] for k in('generalAdd','gneralShare','generalImport','generalExport')] for n in('Member','Sales Manager','Employee','Accounting Administrator')})
print('levels seen',collections.Counter((x['readLevel'],any(v['canRead'] for v in x['views'])) for n in D for x in D[n]['sheets']))
if 'go' in sys.argv:
    for n in('Sales Manager','Accounting Administrator','Inventory Administrator','POS Manager','HR Officer','Purchase Administrator','Manufacturing Administrator','Maintenance Manager','Project Administrator','Recruiter','Time Off Officer','Fleet Manager'):
        R=Role(n,'MASTER-B19')
        try:
            R.page('Configuration Dashboard')['checked']=True
            if n=='Sales Manager': R.page('Sales Performance Dashboard')['checked']=True
            print(list(R.plan())); ok=R.save('opens the page Configuration Dashboard'+(' and Sales Performance Dashboard' if n=='Sales Manager' else ''))
            if not ok: break
        except BaseException: R.drop(); raise
