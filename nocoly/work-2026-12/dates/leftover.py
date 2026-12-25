import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
D={'analysislink':'1','sorttype':'en','showformat':'DD/MM/YYYY#EN#','showtype':'3'}; T={**D,'showtype':'6','hour12':'1'}
fx=lambda e:json.dumps({'type':'mdfunction','expression':e,'status':1})
def views_with(sh,cid): return [v for v in sh.views() if cid in json.dumps([v.get('displayControls'),v.get('showControls'),(v.get('advancedSetting') or {}).get('sysids')])]
part=sys.argv[1]
if part=='leads':
    sh=Sheet('Leads','DATES','dates'); old=[c for c in sh.controls if c['type']==37 and c['controlName'].startswith('Next Activity Deadline')][0]
    if not [c for c in sh.controls if c['controlName']=='Next Activity Deadline' and c['type']==53]:
        sh.add([{'controlName':'Next Activity Deadline ','type':53,'size':3,'enumDefault2':15,'fieldPermission':'100','desc':old.get('desc') or '','advancedSetting':D,'dataSource':fx(f"${old['controlId']}$")}],'The deadline as a formula: the form writes a roll-up of a date in a fixed form'); new=[c for c in sh.controls if c['controlName'].startswith('Next Activity Deadline') and c['type']==53][0]
        place={k:old.get(k) for k in('row','col','size','sectionId')}
        sh.change({old['controlId']:{'controlName':'Next Activity Deadline (Service)','fieldPermission':'011','row':90},new['controlId']:{'controlName':'Next Activity Deadline',**place}},'The formula stands in the place of the roll-up; the roll-up works on, hidden')
    new=[c for c in sh.controls if c['controlName']=='Next Activity Deadline' and c['type']==53][0]
    for v in views_with(sh,old['controlId']):
        full=sh.view(v['viewId']); full['displayControls']=[new['controlId'] if x==old['controlId'] else x for x in full.get('displayControls') or []]; full['showControls']=[new['controlId'] if x==old['controlId'] else x for x in full.get('showControls') or []]; sh.save_view(full,['displayControls','showControls'],'The cards show the formula in place of the roll-up'); print(v['name'],'done')
else:
    for n,desc in (('Lots & Serial Numbers','When the lot was made.'),('Label Prints','When the labels were made.')):
        sh=Sheet(n,'DATES','dates')
        if not [c for c in sh.controls if c['controlName']=='Created On' and c['type']==53]: sh.add([{'controlName':'Created On','type':53,'size':6,'enumDefault2':16,'fieldPermission':'101','desc':desc,'advancedSetting':T,'dataSource':fx('$ctime$')}],'The time a record was made, in the form of all dates; the list writes its own system time in a fixed form')
        new=[c for c in sh.controls if c['controlName']=='Created On' and c['type']==53][0]
        for v in views_with(sh,'ctime'):
            full=sh.view(v['viewId']); print(n,v['name'],'showControls',len(full.get('showControls') or []),'custom',(full.get('advancedSetting') or {}).get('customdisplay'),'sysids',(full.get('advancedSetting') or {}).get('sysids'))
            if (full.get('advancedSetting') or {}).get('customdisplay')=='1': full['showControls']=[new['controlId'] if x=='ctime' else x for x in full['showControls']]; sh.save_view(full,['showControls'],'The list shows Created On as DD/MM/YYYY hh:mm:ss AM/PM')
