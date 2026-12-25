import sys, json; sys.path.insert(0,'.'); from nav import *
S=live(); n=0
for g in S:
    for c in g.get('childSections') or []:
        if c['name'] in ('Operations','Catalog','Directory','Bank','Accounting') and g['name'] not in ('Inventory','Point of Sale (POS)'):
            w=(c['workSheetInfo'] or [None])[0]; ic=w and w.get('icon')
            if ic and c.get('icon')!=ic:
                r=s.api_call('HomeApp','UpdateAppSection',{'appId':A,'appSectionId':c['appSectionId'],'appSectionName':c['name'],'icon':ic}); n+=1
S=live(); print(n,'icons set'); print([(g['name'],c['name'],c.get('icon')) for g in S for c in g.get('childSections') or [] if not c.get('icon') or c['name'] in('Operations','Catalog','Directory','Bank','Accounting')])
