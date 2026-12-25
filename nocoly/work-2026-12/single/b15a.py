import sys; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/uat')
from fixlib import *
pj=Sheet('Projects','PRJ-B15','sales'); t=[c for c in pj.controls if c.get('attribute')==1][0]; print(t['controlId'],t['controlName'],t['type'])
A=[('Products','$6b2b4041bb0a1fd6d9c2f759$'),('Product Variants','$6aa90c7d4a22ad87b728e9f0$'),('Order Lines','$6ab0c864e43d174ab37535f8$')]
src=t['controlId']; T=t['type']
for ws,ds in A:
    w=Sheet(ws,'PRJ-B15','sales'); have=[c for c in w.controls if c['controlName']=='Service Project (Service)']
    if not have:
        m=[c for c in Sheet('Product Variants','PRJ-B15','sales').controls if c['controlId']=='6b2b4046bb0a1fd6d9c2f772'][0]
        n={k:copy.deepcopy(m[k]) for k in ('advancedSetting','size','strDefault','enumDefault') if k in m}
        n.update(controlName='Service Project (Service)',type=30,dataSource=ds,sourceControlId=src,sourceControlType=T,fieldPermission='011',row=9999,col=0,alias='')
        r=w.add([n],'hidden look-up: the project a product\'s task is made in'); print(ws,str(r)[:200]); w.load(); have=[c for c in w.controls if c['controlName']=='Service Project (Service)']
    c=have[0]; print(ws,c['controlId'],c['type'],c.get('dataSource'),c.get('sourceControlId'),c.get('sourceControlType'),c.get('strDefault'),c.get('fieldPermission')); src=c['controlId']
