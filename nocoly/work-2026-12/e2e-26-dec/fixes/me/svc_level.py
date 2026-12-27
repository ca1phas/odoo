"""Read-only: how the levels of a repair's parts and their total stand, a few times one after the other.   svc_level.py [times] [pause]"""
import sys,time,json,os
sys.path.insert(0,'/tmp/claude-0/s/540252497051/scratchpad/uft')
from fixlib import *
RO='6b20174da62994a5e39a4485'; PARTS='6b201759050e3b2a11d0d64e'
st=json.load(open(f'{UAT}/state/E2E-SVC-06.json')); run=str(st['run']); S=st['runs'][run]; rid=S.get('repair')
def get(ws,i): r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':ws,'rowId':i,'getType':1,'appId':APP}); d=r.get('data') if 'data' in r else r; return json.loads(d['rowData']) if isinstance(d,dict) and 'rowData' in d else d
if not rid: sys.exit(f'run {run}: no repair yet')
for k in range(int(sys.argv[1]) if len(sys.argv)>1 else 1):
    o=get(RO,rid); r=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':RO,'rowId':rid,'controlId':'6b2017596833155b66a63daa','pageIndex':1,'pageSize':20,'getType':1,'appId':APP}); L=r.get('data') if isinstance(r.get('data'),list) else (r.get('data') or {}).get('data') or r.get('data',[])
    print(now().strftime('%H:%M:%S'),'run',run,'total',o.get('6b2e8680bb0a1fd6d9c71024'),'|',o.get('6b2e86833c113f17706468b6'),'| lines',[(x.get('6b2e85d94c38d63d3e841f8f'),str(x.get('6b2e85d74c38d63d3e841f8a'))[:60]) for x in L]); time.sleep(float(sys.argv[2]) if len(sys.argv)>2 else 0)
