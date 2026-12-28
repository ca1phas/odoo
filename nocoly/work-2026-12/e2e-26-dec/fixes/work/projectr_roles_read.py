import sys,json; sys.path[:0]=['/tmp/claude-0/s/540252497051/scratchpad/uft','/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work']
from projectr_rl import *
rs=R_.get_roles(s,APP); json.dump([dict(name=r['name'],roleId=r['roleId']) for r in rs],open(f'{FIX}/work/projectr_rolelist.json','w'),ensure_ascii=False,indent=1)
say(len(rs),'roles'); M={}
with cf.ThreadPoolExecutor(5) as ex: M=dict(zip([r['name'] for r in rs],ex.map(lambda r:model(r['roleId']),rs)))
json.dump(M,open(f'{FIX}/work/projectr_roles_before.json','w'),ensure_ascii=False)
pk=[k for k in next(iter(M.values()))['pages'][0]]; say('page keys',pk)
for n,m in M.items():
    p=[x for x in m['pages'] if x['name']=='Settings']; v=[x for x in m['sheets'] if x['sheetName']=='Valuation Adjustments']; v=v[0] if v else {}
    say(n[:28].ljust(28),'| way',m.get('permissionWay'),'type',m.get('roleType'),'| Settings',[x.get('checked') for x in p],'| VA',{k:v.get(k) for k in('canAdd','readLevel','editLevel','removeLevel','navigateHide')},[(x['viewName'],x['canRead'],x.get('canEdit'),x.get('canRemove')) for x in v.get('views',[])])
