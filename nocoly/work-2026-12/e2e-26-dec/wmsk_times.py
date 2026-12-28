"""the two small tables 'When the stock figures were made', as the pages get them (read-only)"""
import json,time
from hap_cli.core.session import Session
s=Session.load('nocoly'); PG={'6b30dc7f54f0997e1910b6f5':'6afc10386e43cc3f393393a0','6b30dc7fedbe0c4353aa1c31':'6afc10396e43cc3f393393a4'}
import re
for i,p in PG.items():
    d=s.report_call('report/getData',{'reportId':i,'pageId':p,'reload':True,'version':'6.5'},method='POST') or {}; d=d.get('data',d) if isinstance(d,dict) else d; t=json.dumps(d,ensure_ascii=False); print(time.strftime('%H:%M',time.gmtime(time.time()+28800)),i,re.findall(r'Figures made at [^"\\]*',t)[:8])
