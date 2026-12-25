from fixlib import *
L=('MRP-B19','wms'); LOT=ws_id('Lots & Serial Numbers'); M=Sheet('Manufacturing Orders',*L)
g=[c for c in M.controls if c['controlName'] in('Components Transfer','Finished Products Transfer','By-Products Transfer','Backorder of')]
print([(c['controlName'],c['row'],c['col'],c['size'],c.get('sectionId')) for c in g])
near=[c for c in M.controls if c.get('sectionId')==g[0].get('sectionId')]; print(sorted([(c['row'],c['col'],c['size'],c['controlName'],c['fieldPermission']) for c in near])[-22:])
print([ (r['name'][:70],r['ruleItems'][0]['type']) for r in M.rules()])
if not [c for c in M.controls if c['controlName']=='Lots Used']:
    mk=lambda n,a,d:{'controlName':n,'type':29,'enumDefault':2,'dataSource':LOT,'alias':a,'size':6,'desc':d,'fieldPermission':'101','strDefault':'000','showControls':['6ac327550e590eb436fe2f76'],'advancedSetting':{'showtype':'3','bidirectional':'0','allowlink':'1','allowcancel':'0','searchrange':'1'}}
    M.add([mk('Lots Used','x_lots_used','The lots and serial numbers of the components that went into this order.'),mk('Lots Made','x_lots_made','The lots and serial numbers that came out of this order.')],'which lots went in and which came out')
for n in('Lots Used','Lots Made'): c=M.c(n); print({k:c.get(k) for k in('controlId','enumDefault','sourceControlId','row','fieldPermission','advancedSetting')})
print([c['controlName'] for c in Sheet('Lots & Serial Numbers').controls if c['type']==29 and c['dataSource']==M.id])
