from fixlib import *
w=Sheet('Order Lines'); nm={x['controlId']:x['controlName'] for x in w.controls}
for n in ['Combo Choices on a combo only','A goods line is delivered by its delivery','The product, the type and the unit of a line','Stock availability shows on quotations','A section or a note carries no figures',"Customer's Copy on a section"]:
    r=w.rule(n); print(n, json.dumps([[ (nm.get(g['controlId'],g['controlId']),g['dataType'],g['filterType'],g['spliceType'],g['values'],g['value']) for g in (f['groupFilters'] or [f])] for f in r['filters']],ensure_ascii=False), [i['type'] for i in r['ruleItems']])
r=Sheet('Routes'); 
for c in r.controls: print(c['controlName'],c['controlId'],c['type'],end=' | ')
rows=s.api_call('Worksheet','GetFilterRows',{'worksheetId':r.id,'appId':APP,'viewId':r.id,'pageSize':100,'pageIndex':1,'filterControls':[]}); rows=rows.get('data',rows)
rows=rows['data'] if isinstance(rows,dict) else rows
print()
t=[c['controlId'] for c in r.controls if c['attribute']==1][0]
for x in rows: print(x[t],'active',x.get('6ac3222f0e590eb436fe2ced'),'sel',x.get('6b253072ee32e0febcedc013'))
