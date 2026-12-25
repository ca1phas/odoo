from fixlib import *
w=Sheet('Invoices')
for k in sorted(w.controls,key=lambda k:(k['row'],k['col'])):
    if k.get('sectionId')=='6aa920d74a73a3142152e68f': print(k['row'],k['col'],k['size'],k['type'],k['controlName'],k['controlId'],k['fieldPermission'])
for r in w.rules():
    t=json.dumps(r.get('ruleItems'))
    if '6aa920d74a73a3142152e693' in t: print(r['ruleId'],r['name'],r['type'],r.get('disabled'),[(i['type'],len(i['controls'])) for i in r['ruleItems'] if '6aa920d74a73a3142152e693' in json.dumps(i)])
