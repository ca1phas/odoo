import sys; sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft'); from fixlib import *
from hap_cli.core import record as R
VP='6b253092ee32e0febcedc01a'; V='41265ad4-a6db-4540-8a2f-fcaeedbb82fd'; old=json.load(open('tmp/extraz/old.json')); rel=lambda i: json.dumps([{'sid':i}])
def make(price,prod=None):
    v=[('6b2530923c113f17705cf19a',29,rel(V)),('6b2530a260452c88e5530d30',8,str(price)),('6b2530a14c38d63d3e7c92c1',6,'1')]+([('6b2530a74c38d63d3e7c9448',29,rel(prod))] if prod else [])
    r=R.create_record(s,VP,[{'controlId':c,'type':t,'value':x} for c,t,x in v],app_id=APP,check_rules=False,fill_defaults=False); d=r.get('data',r) if isinstance(r,dict) else r; return d.get('rowid') or d.get('rowId') if isinstance(d,dict) else d
t0=stamp(); ids=[make(9),make(12.5),make(7),make(5,old['p1'])]; print(t0,ids); time.sleep(8)
s.api_call('Worksheet','UpdateWorksheetRow',{'worksheetId':VP,'rowId':ids[2],'appId':APP,'newOldControl':[{'controlId':'6b2530a74c38d63d3e7c9448','type':29,'value':rel(old['p1'])}],'triggerWorkflow':False}); json.dump(ids,open('tmp/extraz/t18.json','w'))
