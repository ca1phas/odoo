import sys,json; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import s,_menu
P=[(n,v['id']) for n,v in _menu.items() if 'Production Dashboard' in n]; print(P)
d=s.report_call('custom/getPage',{'appId':P[0][1]},method='GET'); d=d.get('data',d)
for c in d.get('components') or []:
    nm=(c.get('name') or '')+' '+str((c.get('config') or {}).get('name') or ''); v=c.get('value')
    if c.get('type') in(1,'1','analysis') and v:
        try: r=s.report_call('reportConfig/getReportConfigDetail',{'reportId':v,'appId':'6b200bba6833155b66a63a2e'},method='GET')
        except Exception as e:
            print('config call failed',repr(e)[:160]); break
        r=r.get('data',r); 
        if 'late' in str(r.get('name','')).lower(): print(r.get('name'),json.dumps(r.get('filter'),ensure_ascii=False)[:1500])
