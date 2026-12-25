"""one cash move on my own test session, as the till saves it: python3 move.py <session row id> <amount> <reason>"""
import sys,json
sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
d=json.load(open(f"{UAT}/snap/ws/{ws_id('Cash Moves')}.json"))['info']['template']['controls']; c={x['controlName']:x for x in d}
o=next(x['key'] for x in c['Type']['options'] if x['value']=='Cash In'); sid,amt,why=sys.argv[1:4]
r=s.api_call('Worksheet','AddWorksheetRow',{'worksheetId':ws_id('Cash Moves'),'appId':APP,'rowStatus':1,'receiveControls':[{'controlId':c['Session']['controlId'],'type':29,'value':json.dumps([{'sid':sid}])},{'controlId':c['Type']['controlId'],'type':11,'value':json.dumps([o])},{'controlId':c['Amount']['controlId'],'type':8,'value':amt},{'controlId':c['Reason']['controlId'],'type':2,'value':why}]})
r=r.get('data',r) if isinstance(r,dict) else r; print('saved', (r or {}).get('rowid') or str(r)[:200])
