import sys; sys.path.insert(0,'.'); from nav import *
W=where(live()); pick={'CRM':'Leads','Sales':'Orders','Purchase':'Vendor Pricelists','Inventory':'Transfer','Manufacturing':'Work Centers','Fleet':'Vehicles','Invoicing':'Invoices','Expenses':'Expenses','HR':'Employees','Project':'Projects'}
S=live(); shop=next(g.get('icon') for g in S if g['name']=='Point of Sale (POS)'); G=next(g for g in S if g['name']=='Dashboards')
for c in G['childSections']:
    ic=shop if c['name']=='Point of Sale' else W[pick[c['name']]][0][2].get('icon')
    if ic and c.get('icon')!=ic: s.api_call('HomeApp','UpdateAppSection',{'appId':A,'appSectionId':c['appSectionId'],'appSectionName':c['name'],'icon':ic})
print([(c['name'],c.get('icon')) for c in next(g for g in live() if g['name']=='Dashboards')['childSections']])
