import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft/fixes/work/mrpy')
from rec import *
def asks(rule,frm,to):
    q=[x for x in rows('Reordering Rules',rule,3) if named('Reordering Rules',x).get('Name')==rule][0]['rowid']
    for p in range(1,6):
        r=s.api_call('Worksheet','GetWorksheetOperationLogs',{'worksheetId':ws_id('Reordering Rules'),'rowId':q,'pageIndex':p,'pageSize':50,'objectType':2}); r=r.get('data',r)
        l=(r.get('logs') if isinstance(r,dict) else r) or []
        for x in l:
            c=x.get('operatContent') or {}; t=str(c.get('createTime'))
            if not frm<=t<=to: continue
            for d in c.get('logData') or []:
                if d.get('name','').startswith('Asked to Order'):
                    m=re.search(r"workflowedit/(\w+)/",(x.get('opeartorInfo') or {}).get('fullname') or ''); print('  ',t,'->',d.get('newValue') or 'emptied','| workflow',m.group(1) if m else '?')
        if len(l)<50: break
for t,a in (('right, 27 Dec 16:52',('REO/00446','2026-12-27 16:50','2026-12-27 16:54')),('right, 28 Dec 04:49',('REO/00539','2026-12-28 04:47','2026-12-28 04:51')),('wrong, 28 Dec 11:37',('REO/00623','2026-12-28 11:36','2026-12-28 11:37:10')),('wrong, 28 Dec 11:55',('REO/00630','2026-12-28 11:53','2026-12-28 11:55:30')),('after the repair, 13:13',('REO/00623','2026-12-28 13:12','2026-12-28 13:13:30'))):
    print(t); asks(*a)
