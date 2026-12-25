from fixlib import *
L='crm'; F='CRM-G15'; TEAM='6b2e30204c38d63d3e83fccf'; INV='6b2e3023ee32e0febcf527fc'; TG='6aad0f72bd43f55762c7580e'
i=Sheet('Invoices',F,L); t=Sheet('Sales Teams',F,L)
i.change({'Salesperson':{'size':3},TEAM:{'row':23,'col':2,'size':3}},'Sales Team stands beside Salesperson')
t.change({'Invoicing Target':{'size':3},INV:{'row':2,'col':2,'size':3}},'Invoiced This Month stands beside the target')
r=[r for r in i.rules() if r['ruleId']=='6aa9f86de54d2a34fa4dff23'][0]
if not [x for x in i.rules() if x['name']=='The sales team is for customer documents']:
    n=copy.deepcopy(r); n.pop('ruleId'); n['name']='The sales team is for customer documents'; n['ruleItems'][0]['controls'][0]['controlId']=TEAM; print(i.save_rule(n,'Sales Team shows on customer documents only'))
v=t.view('Sales Teams')
for k in('showControls','displayControls'):
    if INV not in v[k]: v[k].insert(v[k].index(TG)+1,INV)
t.save_view(v,['showControls','displayControls'],'Invoiced This Month as a column after the target')
