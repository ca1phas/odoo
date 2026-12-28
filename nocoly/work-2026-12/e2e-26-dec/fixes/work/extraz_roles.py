import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work')
from salesr_page import *
PG=('6afc10386e43cc3f393393a0','6afc10396e43cc3f393393a4'); CO='6ad980d7021d1ae0606cc6d8'
r=s.api_call('AppManagement','GetRolesWithUsers',{'appId':APP}); un=lambda z: z.get('data',z) if isinstance(z,dict) else z; L=un(r); L=L if isinstance(L,list) else (L.get('roles') or L.get('list') or [])
print(len(L),'roles'); one=0
def det(x): d=s.api_call('AppManagement','GetRoleDetail',{'appId':APP,'roleId':x['roleId']}); return x,un(d)
with cf.ThreadPoolExecutor(6) as ex: D=list(ex.map(det,L))
for x,d in D:
    pages={p.get('pageId') or p.get('id'):p for p in d.get('pages') or []}; sh=next((q for q in d.get('sheets') or [] if q['sheetId']==CO),None)
    pg=[('Y' if (pages.get(p) or {}).get('checked') else '-') for p in PG]
    if not one and sh: one=1; print('keys',list(sh),json.dumps(sh.get('views'))[:260],json.dumps(list(pages.values())[:1])[:200])
    print(x['name'][:28],x.get('permissionWay') or d.get('permissionWay'),pg,'Companies',{k:sh.get(k) for k in('readLevel','canAdd','editLevel')} if sh else None,[(v.get('viewId','')[-4:],v.get('canRead')) for v in (sh or {}).get('views') or []])

c=Sheet('Companies','x','extraz'); d=c.info(); d=d.get('data',d); v=d['views'][0]; print('view keys',sorted(v)[:40]); rows=s.api_call('Worksheet','GetFilterRows',{'worksheetId':CO,'appId':APP,'viewId':CO,'pageIndex':1,'pageSize':20,'filterControls':[]}); rows=un(un(rows)); rows=rows if isinstance(rows,list) else rows.get('data') or []; print('companies',len(rows),[(q.get('rowid','')[:8],q.get('6b2b3b4b3c113f1770605471')) for q in rows])
p=load(PG[1]); print('embedded view',json.dumps(next(q for q in p['components'] if q['type']==5))[:900])
