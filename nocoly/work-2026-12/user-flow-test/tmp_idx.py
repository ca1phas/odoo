"""Assign every worksheet and page of EMS to exactly one module; write modules.json, snap/wfindex.json and sheets/<module>.md."""
import json, re, collections, sys, os
R=os.path.dirname(os.path.abspath(__file__)); S=f'{R}/snap'
menu=json.load(open(f'{S}/menu.json'))
MOD=collections.OrderedDict([
 ('crm',     dict(name='CRM', cls='CRM - customer relationship management', sections=['CRM','Activities'])),
 ('sales',   dict(name='Sales', cls='OMS - quotations, sales orders, price lists', sections=['Sales'])),
 ('pos',     dict(name='Point of Sale', cls='POS - shop till', sections=['Point of Sale (POS)'])),
 ('purchase',dict(name='Procurement', cls='SRM - requests for quotation, purchase orders, vendor prices', sections=['Purchase'])),
 ('wms',     dict(name='Inventory and Warehouse', cls='WMS - stock, transfers, counting, replenishment, traceability', sections=['Inventory'])),
 ('mrp',     dict(name='Manufacturing', cls='MRP - bills of materials, manufacturing and work orders', sections=['Manufacturing'])),
 ('service', dict(name='Service and Assets', cls='EAM - repair, equipment maintenance, fleet', sections=['Repair','Maintenance','Fleet'])),
 ('finance', dict(name='Finance and Accounting', cls='FMS - invoicing, payments, bank, tax, ledger, reports, e-invoice', sections=['Invoicing','Analytic Accounting'])),
 ('hr',      dict(name='Human Resources', cls='HRM - employees, time off, recruitment, expenses', sections=['Employees','Time Off','Recruitment','Expenses'])),
 ('project', dict(name='Project and Timesheets', cls='PSA - projects, tasks, milestones, timesheets', sections=['Project'])),
 ('master',  dict(name='Master Data and Platform', cls='MDM - contacts, companies, products, units, roles, menu', sections=['Contacts','Products'])),
])
MOVE={'Pricelists':'sales','Price Rules':'sales','Delivery Methods':'sales','Delivery Price Rules':'sales','Maintenance Teams':'service','Equipment Categories':'service','Bank Accounts':'finance',
 'CRM Pipeline Dashboard':'crm','Pipeline Analysis':'crm','Sales Operations Dashboard':'sales','Sales Performance Dashboard':'sales','Sales Manager Dashboard':'sales','Sales Analysis':'sales',
 'Configuration Dashboard':'master','Inventory Operations Dashboard':'wms','Inventory Reporting Dashboard':'wms','POS System':'pos','Point of Sale Analysis':'pos'}
OUT={'TEST IL Defaults','TEST IL Firm','ZZ obsolete – TEST PR Trial Orders','ZZ obsolete – TEST PR Trial Lines','TEST PT formulas','ZZ obsolete – TEST AF buttons'}
sec2={s:k for k,v in MOD.items() for s in v['sections']}
for r in menu:
    r['module']='' if r['name'] in OUT else MOVE.get(r['name']) or sec2.get(r['section'])
    if r['module'] is None: sys.exit('unassigned: '+r['name'])
byid={r['id']:r for r in menu}
PRE=[('Inventory','wms'),('Invoicing','finance'),('MyInvois','finance'),('Analytic','finance'),('POS','pos'),('Point of Sale','pos'),('Employees','hr'),('Time Off','hr'),('Allocations','hr'),('Recruitment','hr'),('Expenses','hr'),('Contracts','service'),('Fleet','service'),('Repair','service'),('Maintenance','service'),('Project','project'),('Timesheets','project'),('Manufacturing','mrp'),('Contacts','master'),('Products','master'),('Purchase','purchase'),('Sales','sales'),('Calculated Probability','crm'),('Book a Stripe','finance')]
KIND={1:'record event',5:'schedule',6:'date field',7:'webhook',8:'button',9:'approval',12:'sub-process',16:'sub-process',17:'called by name',45:'loop'}
W=json.load(open(f'{S}/workflows.json')); idx=[]
for p in W:
    w=byid.get(p.get('appId')) or byid.get(p.get('_groupId')); mod=w['module'] if w else next((m for k,m in PRE if re.sub(r'^ZZ (obsolete|TEST)( - | – )','',p['name']).startswith(k)),'')
    idx.append(dict(id=p['id'],name=p['name'],explain=p.get('explain') or '',ws=w['name'] if w else p['_groupName'],module=mod,kind=KIND.get(p['startAppType'],str(p['startAppType'])),on=bool(p['enabled']),owner=(p.get('ownerAccount') or {}).get('fullname',''),modified=p.get('lastModifiedDate')))
json.dump(idx,open(f'{S}/wfindex.json','w'),ensure_ascii=False)
