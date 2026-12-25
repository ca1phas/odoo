import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *
w=Sheet('Invoice Lines','MASTER-B23','master'); F='6b2e1f9abb0a1fd6d9c6dcc1'
v=w.view('My Invoice Lines')
if 'user-self' not in v['filters'][0]['values'][0] or '\\' in v['filters'][0]['values'][0]:
    v['filters'][0]['values']=['user-self']; v['filters'][0]['value']=''; w.save_view(v,['filters'],'the user himself as salesperson')
v=w.view('My Invoice Lines'); print(v['filters'][0]['values'])
def cnt(ws,view,filt=None):
    r=s.api_call('Worksheet','GetFilterRowsTotalNum',{'worksheetId':ws,'viewId':view,'appId':APP,'searchType':1,'filterControls':filt or [],'status':1}); return r if not isinstance(r,dict) else r.get('data',r)
I=ws_id('Invoices'); ne=lambda c:[{'controlId':c,'dataType':26,'spliceType':1,'filterType':8,'values':[],'value':''}]
print('my lines',cnt(w.id,v['viewId']),'lines with salesperson',cnt(w.id,w.id,ne(F)),'invoices with salesperson',cnt(I,I,ne('6aa920d74a73a3142152e693')),'my invoices',cnt(I,'6b2aba8e4c38d63d3e7f4d3f'))
