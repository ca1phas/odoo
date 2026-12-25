import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat/work_master')
from rl import *; from rcell import D
def btns(ws):
    r=s.api_call('Worksheet','GetWorksheetBtns',{'appId':APP,'worksheetId':ws_id(ws),'viewId':'','rowId':''}); return {b['btnId']:b['name'] for b in r}
def off(n,ws,B):
    x=[i for i in D[n]['sheets'] if i['sheetName']==ws][0]; return [B.get(b['buttonId'],'?'+b['buttonId']) for b in x['unableCustomButtons']]
for ws,ns in (('Reordering Rules',['Inventory User','Purchase User','Inventory Administrator']),('Delivery Methods',['Sales Manager']),('Delivery Price Rules',['Sales Manager']),('Products',['Manufacturing Administrator','Manufacturing User','Accounting Administrator','Accountant','Inventory Administrator']),('Product Variants',['Manufacturing Administrator','Accountant'])):
    B=btns(ws); print('##',ws,B)
    for n in ns: print('  off',n,off(n,ws,B))
def sw(n,ws):
    x=[i for i in D[n]['sheets'] if i['sheetName']==ws][0]
    return {k:v['enable'] for k,v in x.items() if isinstance(v,dict)}, [f['fieldName'] for f in x['fields'] if f['notRead']], sum(f['notEdit'] for f in x['fields']),len(x['fields']), x['navigateHide']
def dd(a,b): return {k:(a[k],b.get(k)) for k in a if a[k]!=b.get(k)}
for n,ws,like in (('Purchase User','Reordering Rules','Locations'),('Purchase User','Packaging Barcodes','Locations'),('Purchase Administrator','Reordering Rules','Locations'),('Purchase Administrator','Packaging Barcodes','Locations'),('Sales Manager','Delivery Methods','Pricelists'),('Sales Manager','Delivery Price Rules','Price Rules'),('Salesperson - Personal Pipeline','Invoice Lines','Invoices')):
    a,b=sw(n,ws),sw(n,like); print(n,ws,'switch diff to',like,dd(a[0],b[0]),'hidden',a[1],'noedit',a[2],'of',a[3],'like',b[1:])
