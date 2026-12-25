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
T={1:'text',2:'text',3:'phone',4:'phone',5:'email',6:'number',7:'id card',8:'money',9:'choice',10:'multi choice',11:'choice',14:'file',15:'date',16:'date-time',19:'region',21:'link',25:'words',26:'member',27:'department',28:'stars',29:'relation',30:'lookup',31:'formula',32:'text formula',33:'auto number',34:'sub-table',35:'cascade',36:'tick box',37:'roll-up',38:'date formula',40:'place',41:'rich text',42:'signature',46:'time',47:'barcode',48:'role',49:'search button',51:'related search',53:'function',54:'embedded'}
def ctl(c,all_):
    p=c.get('fieldPermission') or '111'; f=[]
    if p[0]=='0': f.append('hidden')
    elif p[1]=='0': f.append('read-only')
    if len(p)>2 and p[2]=='0' and p[0]!='0': f.append('not on new form')
    t=T.get(c['type'],str(c['type']))
    if c['type'] in (29,34): t+=' → '+(byid.get(c.get('dataSource')) or {}).get('name','?')+(' (many)' if c.get('enumDefault')==2 else '')
    if c['type'] in (9,10,11): t+=': '+' / '.join(o['value'] for o in c.get('options',[]) if not o.get('isDeleted'))
    return f"{c['controlName']}{'*' if c.get('required') else ''} ({t}{'; '+', '.join(f) if f else ''})"
rep={}
for k,v in MOD.items():
    o=[f"# {v['name']} ({v['cls']}) - live configuration read 24 Dec 2026, 16:45\n",'`*` = required. Hidden fields are listed by name only at the end of each worksheet.\n']
    ents=[r for r in menu if r['module']==k]; v['worksheets']=[r['name'] for r in ents if r['type']==0]; v['pages']=[r['name'] for r in ents if r['type']==1]
    if v['pages']: o.append('**Pages (dashboards):** '+', '.join(f"{r['name']} `{r['id']}`" for r in ents if r['type']==1)+'\n')
    nb=nr=0
    for r in ents:
        if r['type']!=0: continue
        d=json.load(open(f"{S}/ws/{r['id']}.json")); i=d['info']; cs=[c for c in i['template']['controls']]
        secs={c['controlId']:c['controlName'] for c in cs if c['type']==52}
        o.append(f"\n## {r['name']} `{r['id']}` · {r['section']}{' › '+r['child'] if r['child'] else ''}{' · not in the menu for users' if r['status']==2 else ''}")
        off=[]; sw={s.get('type'):s for s in (i.get('switches') or [])}
        if i.get('allowAdd') is False: off.append('no New button')
        for ty,nm in ((10,'Create'),(23,'Delete')):
            pass
        o.append('Views: '+', '.join(x['name'] for x in i.get('views') or []))
        vis=collections.OrderedDict(); hid=[]
        for c in sorted(cs,key=lambda c:(c.get('row',0),c.get('col',0))):
            if c['type'] in (22,52,10010): continue
            if (c.get('fieldPermission') or '111')[0]=='0': hid.append(c['controlName']); continue
            vis.setdefault(secs.get(c.get('sectionId'),''),[]).append(ctl(c,cs))
        for sec,l in vis.items(): o.append(('**Tab '+sec+':** ' if sec else '**Form:** ')+' · '.join(l))
        if hid: o.append('Hidden: '+', '.join(hid))
        bs=d['btns'] or []; nb+=len(bs)
        if bs: o.append('**Buttons:** '+'; '.join(f"**{b['name']}**"+(f" - {b['desc']}" if b.get('desc') else '')+(' (asks first: '+re.sub(r'\s+',' ',b['confirmMsg'])[:140]+')' if b.get('clickType')==2 and b.get('confirmMsg') else ' (opens a form)' if b.get('clickType')==3 else '')+(' [only when a condition holds]' if b.get('showType')==2 else '')+f" wf `{b.get('workflowId') or '-'}`" for b in bs))
        rs=i.get('rules') or []; nr+=len(rs)
        if rs: o.append('**Rules:** '+'; '.join(x['name']+(' [off]' if x.get('disabled') else '') for x in rs))
        ws=[w for w in idx if w['ws']==r['name'] and w['module']==k]
        ev=[w for w in ws if w['kind']!='button' and w['on']]
        if ev: o.append('**Automations:** '+'; '.join(f"{w['name']}{' - '+w['explain'] if w['explain'] else ''} `{w['id']}`" for w in ev))
        if any(not w['on'] for w in ws): o.append('Switched off: '+'; '.join(w['name'] for w in ws if not w['on']))
    names={r['name'] for r in ents}; rest=[w for w in idx if w['module']==k and w['ws'] not in names]
    if rest: o.append('\n## Schedules and shared sub-processes\n'+'\n'.join(f"- {w['name']} ({w['kind']}, {'on' if w['on'] else 'off'}){' - '+w['explain'] if w['explain'] else ''} `{w['id']}`" for w in rest))
    open(f'{R}/sheets/{k}.md','w').write('\n'.join(o)); v['buttons']=nb; v['rules']=nr; v['workflows']=sum(w['module']==k for w in idx); v['workflows_on']=sum(w['module']==k and w['on'] for w in idx)
    rep[k]=(len(v['worksheets']),len(v['pages']),nb,nr,v['workflows'],v['workflows_on'],os.path.getsize(f'{R}/sheets/{k}.md'))
json.dump(dict(read='2026-12-24 16:45',modules=MOD,left_out=sorted(OUT)),open(f'{R}/modules.json','w'),ensure_ascii=False,indent=1)
print(f"{'module':9} ws pages btn rules wf on bytes"); [print(f'{k:9}',*x) for k,x in rep.items()]; print('sum ws',sum(x[0] for x in rep.values()),'pages',sum(x[1] for x in rep.values()),'btn',sum(x[2] for x in rep.values()),'wf',sum(x[4] for x in rep.values()),'without a module:',sum(w['module']=='' for w in idx),[w['name'] for w in idx if w['module']==''][:30])
