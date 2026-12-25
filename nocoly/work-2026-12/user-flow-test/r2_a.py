from fixlib import *
w=Sheet('Activity Plan Steps','CRM-B1','crm')
for c in sorted(w.controls,key=lambda c:c['row']):
    if len(c['controlId'])>20: print(c['controlId'],c['controlName'],c['type'],c['fieldPermission'],c['required'],c['row'])
for r in w.rules(): print(r['ruleId'],r['name'],r['type'],r['disabled'],r['checkType'],r['hintType'],[(i['type'],i['message'],[w.c(x['controlId'])['controlName'] for x in i['controls']]) for i in r['ruleItems']],[[ (w.c(g['controlId'])['controlName'],g['filterType'],g['values']) for g in f['groupFilters']] for f in r['filters']])
p=Sheet('Activity Plans','CRM-B1','crm')
print([(c['controlName'],c['type'],c['controlId'],c['advancedSetting'].get('isabnormal')) for c in p.controls if c['type'] in(34,29)])
