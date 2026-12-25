import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
L=ws_id('Invoice Lines'); F='6b2e1f9abb0a1fd6d9c6dcc1'; rid='cfec0be3-68df-4eb1-8890-981e33bfc185'
def row(): 
    d=s.api_call('Worksheet','GetFilterRows',{'worksheetId':L,'viewId':L,'appId':APP,'pageIndex':1,'pageSize':1,'searchType':1,'status':1,'filterControls':[{'controlId':'rowid','dataType':2,'spliceType':1,'filterType':2,'values':[rid],'value':rid}]}); d=d.get('data',d) if isinstance(d,dict) else d
    return next((x for x in d if x['rowid']==rid),None)
def row2():
    q=s.api_call('Worksheet','GetRowRelationRows',{'worksheetId':ws_id('Invoices'),'rowId':'dc7e7865-4a70-4d81-a82a-1b800c74d0d8','controlId':'6aaa2baae43d174ab3749de9','pageIndex':1,'pageSize':50,'getWorksheet':False}); q=q.get('data',q)
    return next(x for x in q if x['rowid']==rid)
b=row2(); print(stamp(), b.get('6aaa2b50e54d2a34fa4e0222') )
fc=Sheet('Invoice Lines','MASTER-B23','master').c(F)
for lab,ctl in (('typed',[{'controlId':F,'type':30,'value':''}]),('whole',[fc]),('empty',[])):
    try: r=s.api_call('Worksheet','RefreshWorksheetRows',{'appId':APP,'viewId':'6aaa2b50e54d2a34fa4e0225','worksheetId':L,'rowIds':[rid],'controls':ctl})
    except Exception as e: r=e
    time.sleep(6); a=row2(); print(lab,str(r)[:150],{k:(b.get(k),a.get(k)) for k in set(a)|set(b) if a.get(k)!=b.get(k)})
    if a.get(F): break
