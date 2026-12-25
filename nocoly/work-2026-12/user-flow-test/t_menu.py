from fixlib import *
from fixlib import s
for p in [('HomeApp','GetApp',{'appId':APP,'getSection':True,'getManager':False}),]:
    r=s.api_call(*p); r=r.get('data',r)
    json.dump(r,open('work_master/app_before.json','w'),ensure_ascii=False)
    for g in r['sections']:
        print(g['appSectionId'],g['name'],len(g.get('workSheetInfo') or []),[ (c['name'],c['appSectionId'],len(c.get('workSheetInfo')or[])) for c in g.get('childSections') or []])
        for x in g.get('workSheetInfo') or []:
            if x['workSheetName'] in ('Maintenance Teams','Equipment Categories','Equipment','Maintenance Requests','Work Centers') or 'Mainten' in (g['name'] or '') or 'Contact' in g['name']: print('    ',x['workSheetId'],x['workSheetName'],x['type'],x.get('status'),x.get('parentGroupId'))
        for c in g.get('childSections') or []:
            if 'Mainten' in c['name'] or 'Contact' in c['name']:
              for x in c.get('workSheetInfo'): print('       ',c['name'],x['workSheetId'],x['workSheetName'],x['type'],x.get('status'))
