import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
def flds(d):
    for x in d.get('fields') or []:
        print('    ',x.get('fieldName') or x.get('fieldId'),'<-',x.get('nodeName') or '',x.get('fieldValueName') or x.get('fieldValueId') or '',str(x.get('fieldValue') or '')[:120])
def filt(d):
    for b in d.get('filters') or []: 
        for g in b['conditions']: print('    ?',[(c['filedValue'],c['conditionId'],[(v.get('nodeName'),v.get('controlName'),str(v.get('value'))[:50]) for v in c['conditionValues']]) for c in g])
f=Flow('6b2a0235ffa867db911675d4','MRP-B22','mrp')
for n in f.nodes:
    print('##',f.nodes[n]['name'],{k:v for k,v in f.det[n].items() if k in('appId','actionId','selectNodeId')}); 
    if f.nodes[n]['type']==CODE: print(f.code(n)[:2600]); print([ (i.get('name'),str(i.get('value'))[:120]) for i in f.det[n].get('inputDatas') or []])
    flds(f.det[n]); filt(f.det[n])
unlock('6b2a0235ffa867db911675d4')
f=Flow('6b2a022dffa867db9116646b','MRP-B22','mrp')
for i in ['6b2a022dffa867db9116646d','Make the product\'s transfer (Draft)',"The product's stock move (Draft)",'A component it used','The components it used','6b2a02cdfde3866cd8f1bbe6','6b2a02cae4b29d3f7d2371b8','6b2a02cbf628c04aa33def3d','6b2a02d1becccd95cf17ef77','6b2a02cff628c04aa33dfec8','The unbuild order is done','The transfer, when all of it is reserved','6b2a0240ffa867db91169498']:
    n=f.id(i); d=f.det[n]; print('##',f.nodes[n]['name'],{k:v for k,v in d.items() if k in('appId','actionId','selectNodeId','subProcessId','subProcessName','executeType')}); flds(d); filt(d)
unlock('6b2a022dffa867db9116646b')
w=Sheet('Unbuild Orders','MRP-B21','mrp')
for c in w.ctrls if hasattr(w,'ctrls') else []: print(c['controlName'],c['controlId'],c['type'],c.get('dataSource'),c['row'],c['col'],c['size'],c.get('fieldPermission'),c.get('sectionId'))
print([a for a in dir(w) if not a.startswith('__')])
unlock(w.id if hasattr(w,'id') else '6b29ff7360452c88e554e7f3')
