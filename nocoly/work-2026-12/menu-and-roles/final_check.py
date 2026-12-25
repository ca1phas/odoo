import sys,json,copy,concurrent.futures as cf,subprocess; sys.argv=['x','none']
from audit_target import *; import rl
old=json.load(open('roles_1833.json')); ids={n:m['roleId'] for n,m in old.items()}; ids['CEO']=json.load(open('ceo_now.json'))['roleId']
with cf.ThreadPoolExecutor(5) as ex: L=dict(zip(ids,ex.map(lambda n:rl.model(ids[n]),ids)))
json.dump(L,open('roles_after.json','w'),ensure_ascii=False)
for n,m in L.items():
    if n=='CEO': want=json.load(open('ceo_now.json'))
    else: want=target(n,copy.deepcopy(old[n]),old)
    vis={s['sheetName'] for s in m['sheets'] if any(v['canRead'] for v in s['views'])}; x={k:v for k,v in rl.diff(want,m).items() if not(k[0] not in vis and k[0] not in('page',) and k[1] not in('view','canAdd'))}
    if x: print(n,len(x),list(x.items())[:3])
print('roles read',len(L),'| buttons open to a role that can only look, beyond the known ones:'); [print('  ',k,v) for k,v in audit(L).items() if v!=['CEO']]
print('members now',{n:len(m['userIds']) for n,m in L.items() if len(m['userIds'])!=len(old.get(n,{'userIds':[]})['userIds'])} or 'as before'); print('may export:',[n for n,m in L.items() if any(s['worksheetExport']['enable'] and any(v['canRead'] for v in s['views']) for s in m['sheets'])],'share:',[n for n,m in L.items() if any((s['worksheetShareView']['enable'] or s['recordShare']['enable']) and any(v['canRead'] for v in s['views']) for s in m['sheets'])],'import:',[n for n,m in L.items() if any(s['worksheetImport']['enable'] and any(v['canRead'] for v in s['views']) for s in m['sheets'])])
print('private employee fields:',{n:len([1 for f in sheet(m,NM['Employees'])['fields'] if f['notRead']]) for n,m in L.items() if any(v['canRead'] for v in sheet(m,NM['Employees'])['views'])})
