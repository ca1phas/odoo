from fixlib import *
x=Sheet('Invoices')
for k in x.controls:
    if re.search(r'sales ?person|order|source doc|origin|campaign|medium|^source|referrer|incoterm|customer ref|^other|bank acc|unique',k['controlName'],re.I) or k['type']==52: print(k['controlId'],k['type'],k['controlName'],k.get('alias'),k.get('fieldPermission'),k.get('row'),k.get('col'),k.get('size'),k.get('sectionId'),(k.get('dataSource') or '')[:60],(k.get('sourceControlId') or ''))
c=x.c('Untaxed Amount (MYR)'); print(json.dumps({k:v for k,v in c.items() if v},ensure_ascii=False)[:900])
c=x.c('6b2aa755bb0a1fd6d9c225be'); print(c['controlName'])
