import json,subprocess,concurrent.futures as cf
A='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
def run(*a): return json.loads(subprocess.run(['hap','--profile','nocoly','--json','app','role',*a,'-a',A],capture_output=True,text=True).stdout)
d=run('list'); d=d.get('data',d) if isinstance(d,dict) else d; d=d.get('roles',d) if isinstance(d,dict) else d
menu={r['name']:r['id'] for r in json.load(open('snap/menu.json'))}; E,V=menu['Employees'],menu['Employee Versions']
ws=json.load(open(f'snap/ws/{E}.json'))['info']; nm={c['controlId']:c['controlName'] for c in ws['template']['controls']}; vn={v['viewId']:v['name'] for v in ws['views']}
SENS=['Wage','Hourly Cost','Private Phone','Birthday','Identification No','Passport No','Bank Account','Private Street','Marital Status','Emergency Phone']
def one(r):
    try: x=run('permissions',r.get('roleId') or r.get('id')); x=x.get('data',x)
    except Exception as e: return r.get('name'),'unreadable '+str(e)[:60]
    out=[]
    for s in x.get('worksheetPermissions') or []:
        if s['id']==E:
            views=[vn.get(v.get('id') or v.get('viewId'),'?') for v in s['recordPermissionInViews'] or [] if v.get('read')]; rd=s['recordDataScope'].get('read')
            if views or rd: out.append(('Employees scope',rd,'views',views[:3],'READABLE:',[nm[f['id']] for f in s['fieldPermissions'] or [] if f.get('id') in nm and nm[f['id']] in SENS and f.get('read')]))
        if s['id']==V and (s['recordDataScope'].get('read') or any(v.get('read') for v in s['recordPermissionInViews'] or [])): out.append(('Employee Versions scope',s['recordDataScope'].get('read')))
    return (r.get('name'),x.get('permissionScope'),x.get('type')),out
with cf.ThreadPoolExecutor(6) as ex:
    for n,o in ex.map(one,d):
        if o: print(n,o)
print(len(d),'roles read')
