from fixlib import *
w=Sheet('Leads','CRM-G7','crm')
b=[c for c in w.controls if c.get('dataSource')==w.id and c['type']==29]
for c in b: print(c['controlId'],c['controlName'],c['row'],c['enumDefault'],c.get('sourceControlId'),c.get('fieldPermission'),c['advancedSetting'].get('showtype'),c.get('showControls'))
if any(c['controlName']=='Merged Opportunities' for c in b):
    w.change({'Merged Into':{'row':14,'col':0,'size':12,'fieldPermission':'101','advancedSetting':{'allowcancel':'0'}},
     'Merged Opportunities':{'row':30,'col':0,'size':12,'fieldPermission':'101','desc':'Opportunities that were merged into this one.','alias':'x_crm__merged_opportunity_ids',
        'showControls':[w.c(n)['controlId'] for n in ('Opportunity','Expected Revenue','Salesperson','Contact')],'advancedSetting':{'allowlink':'1','allowdelete':'0','allowcancel':'0','allowexport':'0','showtype':w.c('Activities')['advancedSetting'].get('showtype','5')}}},'place and rights')
