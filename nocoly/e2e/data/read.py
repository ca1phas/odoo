"""Read-only: what the live EMS app looks like, for the test writers. Writes screens.json, roles.json (names and ids of the app's own
parts, no records, no people).   ~/.hap-venv/bin/python nocoly/e2e/data/read.py      Only while role debug is off."""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
from hap_cli.core.session import Session
HERE=os.path.dirname(os.path.abspath(__file__)); APP='6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'; s=Session.load('nocoly')
def call(c,a,p):
    r=s.api_call(c,a,p); return r.get('data',r) if isinstance(r,dict) else r
app=call('HomeApp','GetApp',{'appId':APP,'getSection':True})
if (app.get('debugRole') or {}).get('selectedRoles'): sys.exit('Role debug is on: switch it off first')
OP={1:'contains',2:'is',6:'is not',7:'empty',8:'not empty',13:'>',14:'>=',15:'<',16:'<='}
items=[]
def walk(sec,path):
    for w in sec.get('workSheetInfo') or []:
        if w.get('type')!=2: items.append(dict(section=' > '.join(path+[sec['name']]),name=w['workSheetName'],id=w['workSheetId'],page=w.get('type')==1,shown=w.get('status')==1))
    for c in sec.get('childSections') or []: walk(c,path+[sec['name']])
for sec in app['sections']: walk(sec,[])
def one(i):
    if i['page']: return i
    d=call('Worksheet','GetWorksheetInfo',{'worksheetId':i['id'],'getTemplate':True,'getViews':True,'getRules':True}); C=d['template']['controls']; N={c['controlId']:c['controlName'] for c in C}
    i['views']=[dict(name=v['name'],id=v['viewId'],type=v['viewType']) for v in d.get('views') or []]
    i['newLabel']=(d.get('advancedSetting') or {}).get('btnname') or d.get('entityName') or 'Record'; tabs={c['controlId']:c['controlName'] for c in C if c['type']==52}
    i['fields']=[dict(name=c['controlName'],id=c['controlId'],type=c['type'],**{k:v for k,v in dict(alias=c.get('alias'),required=c.get('required'),unique=c.get('unique'),perm=c.get('fieldPermission') if c.get('fieldPermission') not in ('','111',None) else None,title=c.get('attribute')==1,tab=tabs.get(c.get('sectionId')),options={o['key']:o['value'] for o in c.get('options') or [] if not o.get('isDeleted')},to=c.get('dataSource') if c['type'] in (29,34) else None,many=c.get('enumDefault')==2 if c['type']==29 else None,hint=c.get('hint')).items() if v}) for c in C if c['type'] not in (22,) and len(c['controlId'])==24]
    i['rules']=[dict(name=r['name'],on=not r.get('disabled'),kind={1:'show',2:'hide',3:'edit',4:'read-only',5:'required',6:'error',7:'lock'}.get(it['type'],it['type']),fields=[N.get(x['controlId'],'?') for x in it.get('controls') or []],message=it.get('message')) for r in d.get('rules') or [] for it in r.get('ruleItems') or []]
    b=call('Worksheet','GetWorksheetBtns',{'appId':APP,'worksheetId':i['id']}); i['buttons']=[dict(name=x['name'],id=x['btnId'],click=x['clickType'],confirm=bool(x.get('enableConfirm')),ok=x.get('sureName') or '',note=x.get('desc') or '',**({} if x.get('isAllView') else dict(views=json.loads((x.get('advancedSetting') or {}).get('detailviews') or '[]')))) for x in (b if isinstance(b,list) else [])]
    return i
roles=call('AppManagement','GetRolesWithUsers',{'appId':APP}); roles=roles if isinstance(roles,list) else roles.get('roles')
def role(r):
    d=call('AppManagement','GetRoleDetail',{'appId':APP,'roleId':r.get('roleId') or r.get('id')}); S={}
    if d['roleType']!=0: return None
    for x in d['sheets']:
        v=x['views']; see=[y['viewName'] for y in v if y.get('canRead')]
        if see: S[x['sheetName']]=dict(views=see,add=bool(x.get('canAdd')),edit=any(y.get('canEdit') for y in v),delete=any(y.get('canRemove') for y in v),read=x['readLevel'],editLevel=x['editLevel'],deleteLevel=x['removeLevel'],hidden=[f['fieldName'] for f in x.get('fields') or [] if f.get('notRead')],menu=not x.get('navigateHide'))
    return dict(name=d['name'],id=d['roleId'],about=d.get('description') or '',sheets=S,pages=[p['name'] for p in d.get('pages') or [] if p.get('checked')])
with ThreadPoolExecutor(8) as ex: I=list(ex.map(one,items)); R=[r for r in ex.map(role,roles) if r]
json.dump(dict(app=APP,read=__import__('time').strftime('%Y-%m-%d %H:%M UTC',__import__('time').gmtime()),screens=I),open(f'{HERE}/screens.json','w'),ensure_ascii=False,indent=0); json.dump(R,open(f'{HERE}/roles.json','w'),ensure_ascii=False,indent=0)
print(len(I),'screens',sum(len(i.get('buttons',[])) for i in I),'buttons',sum(len(i.get('rules',[])) for i in I),'rules',len(R),'custom roles')
