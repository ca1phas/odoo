import sys,json; from hap_cli.core.session import Session; from hap_cli.core import instance as I
s=Session.load('nocoly')
for r in sys.argv[1:]:
    d=I.get_history_detail(s,r); d=d.get('data',d)
    w=d.get('works') or d.get('instance',{}).get('works') or []
    print(r,[k for k in d][:20]); 
    for x in w: print('  ',(x.get('flowNode') or {}).get('name'),x.get('status'),str(x.get('causeMsg') or (x.get('instanceLog')or{}).get('causeMsg') or '')[:150])
