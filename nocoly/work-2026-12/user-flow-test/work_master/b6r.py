import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
import concurrent.futures as cf
r=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP}); r=r if isinstance(r,list) else r.get('roles') or r.get('data') or r
with cf.ThreadPoolExecutor(6) as ex: L=list(ex.map(lambda x:(x['name'],x['roleId'],model(x['roleId'])),r))
json.dump({n:m for n,i,m in L},open(UAT+'/work_master/live/b6_%s.json'%sys.argv[1],'w'),ensure_ascii=False)
known=json.load(open(UAT+'/work_master/rolelist.json')); k={x['name']:x['roleId'] for x in known}
for n,i,m in L:
    x=[y for y in m['sheets'] if y['sheetName']=='Contacts']
    if not x: print(n,'NO CONTACTS',k.get(n)==i); continue
    x=x[0]
    print(n,'| idok',k.get(n)==i,'| R%s E%s D%s add%s'%(x['readLevel'],x['editLevel'],x['removeLevel'],x['canAdd']),'|',' ; '.join(v['viewName']+'#'+v['viewId'][-4:]+':'+''.join('1' if v[a] else '0' for a in('canRead','canEdit','canRemove')) for v in x['views']))
