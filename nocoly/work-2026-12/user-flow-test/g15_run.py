import sys,json
from hap_cli.core.session import Session
from hap_cli.core import instance as I
s=Session.load('nocoly')
f=getattr(I,'get_history_detail',None) or getattr(I,'get_instance_detail',None)
d=f(s,sys.argv[1]); d=d.get('data',d)
for w in d.get('works') or d.get('nodes') or []:
    n=w.get('flowNode') or {}
    print(n.get('name') or w.get('name'),w.get('status'),json.dumps(w.get('cause') or w.get('instanceLog') or '',ensure_ascii=False)[:200])
if not d.get('works'): print(json.dumps(d,ensure_ascii=False)[:1500])
