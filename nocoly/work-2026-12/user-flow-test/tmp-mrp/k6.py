exec(open('/tmp/claude-0/s/904649822862/scratchpad/uat/tmp-mrp/bl.py').read())
import sys
for i in sys.argv[1:]:
    r=s.api_call('Worksheet','GetRowDetail',{'worksheetId':MO,'rowId':i,'getType':1,'appId':APP}); r=r.get('data',r); d=json.loads(r['rowData']) if isinstance(r.get('rowData'),str) else r
    print(i[:8],[d.get(k) for k in ('6b2ac73fbb0a1fd6d9c22c43','6b2e40be4c38d63d3e8408f1','6b2e2eeb60452c88e55a57c5')])
