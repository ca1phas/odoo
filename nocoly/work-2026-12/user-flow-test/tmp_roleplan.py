import sys,json,time,collections,concurrent.futures as cf
sys.path.insert(0,'work_master'); from rl import *
T0=1798128000                      # 25 Dec 2026, 00:00 app time: the first eight digits of an id are the time it was made
new=lambda i: len(str(i))==24 and int(str(i)[:8],16)>=T0
R=[x for x in json.load(open('work_master/rolelist.json')) if x['name'] not in('Administrator','Operator','Developer','管理员','运营者','开发者')]
import subprocess
l=json.loads(subprocess.run(['hap','--profile','nocoly','--json','app','role','list','-a',APP],capture_output=True,text=True).stdout); l=l.get('data',l) if isinstance(l,dict) else l; l=l.get('roles',l) if isinstance(l,dict) else l
ids={x['name']:(x.get('roleId') or x.get('id')) for x in l}; names=[n for n in ids if n not in('管理员','运营者','开发者','Administrator','Operator','Developer')]
with cf.ThreadPoolExecutor(5) as ex: M=dict(zip(names,ex.map(lambda n:model(ids[n]),names)))
json.dump(M,open('../nav/roles_live.json','w'),ensure_ascii=False)
views=collections.OrderedDict(); pages={}; 
for n,m in M.items():
    for sh in m['sheets']:
        reads=sh['readLevel']>0 or any(v['canRead'] for v in sh['views'])
        for v in sh['views']:
            if new(v['viewId']): views.setdefault((sh['sheetName'],v['viewName']),{'yes':[],'no':[]})['yes' if v['canRead'] else 'no'].append(n) if reads else None
    for p in m['pages']:
        if new(p['pageId']): pages.setdefault(p['name'],{'yes':[],'no':[]})['yes' if p['checked'] else 'no'].append(n)
print('NEW VIEWS (roles that read the list but not the view)'); [print('  ',k,'| open:',v['yes'],'| closed:',v['no']) for k,v in views.items()]
print('NEW PAGES'); [print('  ',k,'| open:',v['yes'],'| closed:',len(v['no'])) for k,v in pages.items()]
sheets=[sh['sheetName'] for sh in next(iter(M.values()))['sheets'] if new(sh['sheetId'])]; print('NEW WORKSHEETS',sheets,[(n,[sh['sheetName'] for sh in m['sheets'] if new(sh['sheetId']) and (sh['readLevel'] or any(v['canRead'] for v in sh['views']))]) for n,m in M.items() if any(new(sh['sheetId']) and (sh['readLevel'] or any(v['canRead'] for v in sh['views'])) for sh in m['sheets'])][:6])
print('keys of a sheet',[k for k in M[names[0]]['sheets'][0]][:40])
