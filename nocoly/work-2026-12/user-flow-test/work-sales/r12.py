from fixlib import *
w=Sheet('Products','MASTER-B12','sales')
for c in w.controls:
    if any(x in c['controlName'] for x in ('On Hand','Forecast','Track Inv','Product Type','Free','Available')): print(c['controlId'],c['controlName'],c['type'],c.get('fieldPermission'),c.get('dataSource'),c.get('sourceControlId'),c.get('sectionId'),c.get('row'))
for n in ('Products','List'):
    v=w.view(n); print(n,v['viewId'],v['viewType'],'show',v.get('showControls'),'disp',v.get('displayControls'),'ctrls',len(v.get('controls') or []),{k:x for k,x in v['advancedSetting'].items() if k in('customdisplay','showcontrols','sysids','syssort','customShowControls','listorder')})
