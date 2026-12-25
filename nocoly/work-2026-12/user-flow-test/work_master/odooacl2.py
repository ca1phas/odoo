from odooacl import *
from rolemat import M,menu
base=closure(['base.group_user'])
OWN={'Accounting Administrator':['Invoicing','Analytic Accounting','Contacts','Products'],'Accountant':['Invoicing','Analytic Accounting','Contacts','Products'],'Invoicing':['Invoicing','Analytic Accounting','Contacts','Products'],'Accounting Read-only':['Invoicing','Analytic Accounting','Contacts','Products'],
'Salesperson - Personal Pipeline':['Sales','CRM','Activities','Contacts','Products'],'Sales Manager':['Sales','CRM','Activities','Contacts','Products'],'POS Cashier':['Point of Sale (POS)','Products','Contacts'],'POS Manager':['Point of Sale (POS)','Products','Contacts'],
'Inventory User':['Inventory','Repair','Products','Contacts','Purchase','Manufacturing'],'Inventory Administrator':['Inventory','Repair','Products','Contacts','Purchase','Manufacturing'],'HR Officer':['Employees','Time Off'],'Time Off Officer':['Time Off','Employees'],'Recruiter':['Recruitment','Employees'],'Fleet Manager':['Fleet','Contacts'],
'Purchase User':['Purchase','Products','Contacts','Inventory'],'Purchase Administrator':['Purchase','Products','Contacts','Inventory'],'Manufacturing User':['Manufacturing','Products','Contacts','Inventory'],'Manufacturing Administrator':['Manufacturing','Products','Contacts','Inventory'],
'Maintenance Manager':['Maintenance','Contacts'],'Project User':['Project','Contacts'],'Project Administrator':['Project','Contacts','Analytic Accounting'],'Timesheets - Own Timesheets':['Project','Analytic Accounting'],'Timesheets - All Timesheets':['Project','Analytic Accounting'],'Timesheets Administrator':['Project','Analytic Accounting'],
'Expenses - Team Approver':['Expenses'],'Expenses - All Approver':['Expenses'],'Expenses Administrator':['Expenses'],'Employee':None}
def own_rights(groups,model):
    s=closure(groups)-base; out=[0]*4
    for g,r,w,c,u,m in acl.get(model,[]):
        if g in s:
            for k,v in enumerate((r,w,c,u)): out[k]|=v
    return out
W=['read','change','add','delete']
for role,gs in ROLE.items():
    if role=='Employee': continue
    less=[];more=[];rd=[]
    for m in menu:
        if m['type']!=0 or m['name'].startswith(('TEST','ZZ')): continue
        model=ALIAS.get(m['alias'],m['alias'])
        if model not in acl: continue
        full,_=rights(gs,model); own=own_rights(gs,model); lr,lw,ld,la=[bool(x) for x in M[role][m['id']][:4]]; live=[lr,lw,la,ld]
        d=[W[k] for k in range(4) if own[k] and not live[k]]; e=[W[k] for k in range(4) if live[k] and not full[k]]
        if d: less.append(f"{m['name']}: {'/'.join(d)}")
        if e: more.append(f"{m['name']}: {'/'.join(e)}")
        if m['section'] in OWN[role] and full[0] and not lr and not (own[0]): rd.append(m['name'])
    print(f"=== {role}\n  LESS (rights Odoo's own group gives): {'; '.join(less) or '-'}\n  MORE than any Odoo right: {'; '.join(more) or '-'}\n  own area, every Odoo user may read, this role not: {', '.join(rd) or '-'}")
