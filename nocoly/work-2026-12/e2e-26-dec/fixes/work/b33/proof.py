import sys, json, os
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
from hap_cli.core import instance as I
import hap_cli.core as C
P=os.path.dirname(C.__file__)
print(os.popen(f"grep -rn 'GetWorksheetOperationLogs' {P} --include=*.py | head -3 | cut -c1-220; grep -n 'def web_call\\|def workflow_call\\|def [a-z_]*call' {P}/session.py").read())
for iid in ('6b30a568fde3866cd8308825','6b30a5a3fde3866cd83089d1'):
    d=I.get_history_detail(s,iid); d=d.get('data',d)
    print(iid, list(d.keys())[:20]); 
    L=d.get('logs') or d.get('works') or []
    print(len(L), json.dumps(L[0],ensure_ascii=False)[:700] if L else json.dumps(d,ensure_ascii=False)[:700])
