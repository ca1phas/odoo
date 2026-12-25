from fixlib import *
W=ws_id('Products'); rows=[]; p=1
while True:
    r=s.api_call('Worksheet','GetFilterRows',{'worksheetId':W,'appId':APP,'viewId':W,'pageIndex':p,'pageSize':200,'status':1,'filterControls':[]}); d=(r.get('data') if isinstance(r.get('data'),(dict,list)) else r); d=d.get('data',d) if isinstance(d,dict) else d
    rows+=d
    if len(d)<200: break
    p+=1
b=[x for x in rows if '10ef80e0' not in str(x.get('6aa8ea161204328eb1af1017')) and str(x.get('6b10c3246833155b66a33fa3')) in('1','true')]
print(len(rows),'products;',len(b),'not goods and still ticked')
