exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
wo=Sheet('Work Orders','MRPB-G1','mrp'); wc=Sheet('Work Centers','MRPB-G1','mrp'); wd=Sheet('Work Details','MRPB-G1','mrp'); mo=Sheet('Manufacturing Orders','MRPB-G1','mrp')
wo.change({'Planned Start':{'row':5,'col':0},'Planned End':{'row':5,'col':1},'Start':{'row':6},'End':{'row':6,'col':1},'Time':{'row':7}},'planned times above the real ones')
wc.change({'Working Hours':{'row':3,'col':1}},'beside Expense Account')
for v in('10','00'):
    wo.change({'Work Center key (Service)':{'strDefault':v}},'fill the look-up on old work orders, '+v); wd.change({'Schedule key (Service)':{'strDefault':v}},'fill the look-up on old lines, '+v)
def sc(c): 
    if '6b2e2ee73c113f1770644892' not in c['showControls']: c['showControls']=c['showControls'][:4]+['6b2e2ee73c113f1770644892','6b2e2ee73c113f1770644893']+c['showControls'][4:]
mo.change({'Work Orders':sc},'the planned times in the list of work orders')
from collections import Counter
print(Counter(len(str(r.get('6b2e2ee73c113f1770644894') or '')) for r in rows(wo.id)),Counter(len(str(r.get('6b2e2ee94c38d63d3e83fc89') or '')) for r in rows(wd.id)))
print([c['controlName'] for c in Sheet('Working Schedules','x','mrp').controls if c['type']==29])
r=rows(wo.id)[0]; print(r.get('6b2e2ee73c113f1770644894'), str(r.get(WF['wc']))[:120])
