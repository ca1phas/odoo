import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
I=ws_id('Invoices'); L=ws_id('Invoice Lines'); F='6b2e1f9abb0a1fd6d9c6dcc1'
r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':I,'viewId':'6b2aba8e4c38d63d3e7f4d3f','appId':APP,'pageIndex':1,'pageSize':3,'searchType':1,'status':1})
rows=r.get('data',r) if isinstance(r,dict) else r; rows=rows if isinstance(rows,list) else rows['data']
for x in rows:
    q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':I,'rowId':x['rowid'],'controlId':'6aaa2baae43d174ab3749de9','pageIndex':1,'pageSize':3,'getWorksheet':False}); q=q.get('data',q) if isinstance(q,dict) else q
    for l in q[:1]:
        d=s.api_call('Worksheet','GetRowByID',{'worksheetId':L,'rowId':l['rowid'],'getType':1,'appId':APP}); rd=json.loads(d.get('rowData') or '{}') if isinstance(d,dict) else d
        print(x['rowid'],x.get('6aa9f847e54d2a34fa4dfeed'),'sp',str(x.get('6aa920d74a73a3142152e693'))[:80],'| line',l['rowid'],repr(l.get(F))[:90],repr(rd.get(F))[:90],'ownerid',str(l.get('ownerid'))[:60])
