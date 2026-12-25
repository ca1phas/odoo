from fixlib import *
L='crm'; F='CRM-G15'
i=Sheet('Invoices',F,L); o=Sheet('Orders'); t=Sheet('Sales Teams',F,L)
src=o.c('6ab0c0e7bd43f55762c783cb'); print({k:v for k,v in src['advancedSetting'].items() if k not in('chooseshowids','choosecontrolssorts')}, src.get('showControls'))
if not [c for c in i.controls if c.get('alias')=='team_id']:
    n={k:copy.deepcopy(src[k]) for k in ('type','enumDefault','dataSource','showControls','viewId','strDefault','advancedSetting')}
    n['advancedSetting'].pop('defsource',None); n['advancedSetting'].pop('dynamicsrc',None); n['advancedSetting'].pop('defaulttype',None)
    n.update(controlName='Sales Team',alias='team_id',row=23,col=2,size=3,sectionId='6aa920d74a73a3142152e68f',fieldPermission='111',desc='The sales team this document counts for. Left empty, it becomes the team of the sales order, or else the team of the salesperson.')
    print(i.add([n],'The sales team of a customer document'))
if not [c for c in t.controls if c.get('alias')=='invoiced']:
    tg=t.c('Invoicing Target'); n={k:copy.deepcopy(tg[k]) for k in('type','dot','unit','enumDefault','advancedSetting') if k in tg}
    n['advancedSetting']={k:v for k,v in n['advancedSetting'].items() if k not in('min','max','checkrange','defsource')}
    n.update(controlName='Invoiced This Month',alias='invoiced',row=2,col=2,size=3,fieldPermission='100',desc='What this team invoiced this month: customer invoices that are paid, without tax, less credit notes, in ringgit.')
    print(t.add([n],'What a team invoiced this month, next to its target'))
i.load(); t.load()
print([(c['controlName'],c['controlId'],c['row'],c['col'],c['size'],c['sectionId'],c.get('alias'),c['fieldPermission'],c.get('sourceControlId')) for c in i.controls+t.controls if c.get('alias') in('team_id','invoiced')])
