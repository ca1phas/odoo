import sys,json
sys.argv=[sys.argv[0]]+sys.argv[1:]
want=sys.argv[1]; n=int(sys.argv[2]) if len(sys.argv)>2 else 25; sys.argv=[sys.argv[0]]
from bal import *
q=s.api_call('Worksheet','GetFilterRows',{'worksheetId':st.id,'viewId':st.id,'appId':APP,'searchType':1,'status':1,'pageSize':100,'pageIndex':1,'keyWords':want,'filterControls':[],'sortControls':[{'controlId':'ctime','datatype':16,'isAsc':False}],'isGetWorksheet':False}); q=q if isinstance(q,list) else q.get('data',q); q=q if isinstance(q,list) else q.get('data')
q=[x for x in q if (x.get(C['Location Path']) or '').startswith(want) or want in json.dumps(x)]; print(len(q),'balances')
nm=lambda v: (json.loads(v)[0]['name'] if v and v.startswith('[{') else '')
for x in q[:n]:
    c=check(x['rowid']); print('OK   ' if c[3] else 'WRONG',c[0],c[1],nm(x.get(C['Product'])),nm(x.get(C['Lot/Serial Number'])),c[2],x['ctime'][5:16])
