#!/usr/bin/env python3
"""Odoo 19.0 rights per group, read from the source (ir.model.access.csv + implied groups), against the live rights of each EMS role. Offline."""
import csv,glob,os,re,sys,collections,json
import xml.etree.ElementTree as ET
O='/home/user/odoo'
MODS='base mail utm resource calendar uom product analytic account account_edi_ubl_cii l10n_my l10n_my_edi l10n_my_ubl_pint sales_team crm sale sale_management sale_crm sale_stock sale_project sale_timesheet sale_purchase sale_purchase_stock sale_mrp sale_expense sale_loyalty delivery stock stock_account stock_landed_costs stock_delivery stock_picking_batch stock_fleet stock_sms barcodes barcodes_gs1_nomenclature purchase purchase_stock purchase_mrp mrp mrp_account mrp_landed_costs mrp_repair repair maintenance hr_maintenance project project_account project_stock project_purchase project_mrp project_hr_expense project_sale_expense hr hr_timesheet hr_timesheet_attendance hr_expense hr_holidays hr_work_entry hr_recruitment hr_recruitment_skills hr_fleet hr_calendar fleet point_of_sale pos_sale pos_sms pos_restaurant pos_discount pos_mrp pos_repair pos_hr product_expiry project_timesheet_holidays project_todo account_payment onboarding digest'.split()
def path(m): return f'{O}/odoo/addons/{m}' if os.path.isdir(f'{O}/odoo/addons/{m}') else f'{O}/addons/{m}'
imp=collections.defaultdict(set); names={}
def xid(m,r): return r if '.' in r else f'{m}.{r}'
for m in MODS:
    p=path(m)
    if not os.path.isdir(p): print('no module',m,file=sys.stderr); continue
    for f in glob.glob(p+'/security/*.xml')+glob.glob(p+'/data/*.xml'):
        try: t=ET.parse(f)
        except Exception: continue
        for r in t.iter('record'):
            if r.get('model')!='res.groups': continue
            g=xid(m,r.get('id'))
            for fl in r.findall('field'):
                if fl.get('name')=='name': names[g]=fl.text
                if fl.get('name')=='implied_ids': imp[g]|={xid(m,x) for x in re.findall(r"ref\('([^']+)'\)",fl.get('eval') or '')}
                if fl.get('name')=='implied_by_ids':
                    for x in re.findall(r"ref\('([^']+)'\)",fl.get('eval') or ''): imp[xid(m,x)].add(g)
def closure(gs):
    s=set(gs); st=list(gs)
    while st:
        for x in imp.get(st.pop(),()):
            if x not in s: s.add(x); st.append(x)
    return s
acl=collections.defaultdict(list)   # model -> [(group,r,w,c,u,module)]
for m in MODS:
    f=path(m)+'/security/ir.model.access.csv'
    if not os.path.isfile(f): continue
    for row in csv.DictReader(open(f,encoding='utf-8')):
        mod=(row.get('model_id:id') or row.get('model_id/id') or '').split('.')[-1].replace('model_','',1)
        g=(row.get('group_id:id') or row.get('group_id/id') or '').strip()
        acl[mod].append((xid(m,g) if g else '*',*[int(row[k] or 0) for k in('perm_read','perm_write','perm_create','perm_unlink')],m))
def rights(groups,model):
    s=closure(groups); out=[0,0,0,0]; why=[]
    for g,r,w,c,u,m in acl.get(model,[]):
        if g=='*' or g in s:
            for k,v in enumerate((r,w,c,u)): out[k]|=v
            why.append(f'{m}:{g.split(".")[-1]} {r}{w}{c}{u}')
    return out,why
ALIAS={'quotation':'sale_order','transfer':'stock_picking','delivery_methods':'delivery_carrier','delivery_price_rules':'delivery_price_rule','vendor_pricelists':'product_supplierinfo','journal_items':'account_move_line','repair_line':'stock_move','repair_service_line':'sale_order_line','mrp_component':'stock_move','crm_activities':'mail_activity','activity_types':'mail_activity_type','crm_activity_plans':'mail_activity_plan','crm_activity_plan_steps':'mail_activity_plan_template','pos_configs':'pos_config','pos_payment_methods':'pos_payment_method','pos_categories':'pos_category','pos_combos':'product_combo','pos_combo_items':'product_combo_item','pos_bills':'pos_bill','pos_notes':'pos_note','pos_presets':'pos_preset','pos_printers':'pos_printer','pos_sessions':'pos_session','pos_orders':'pos_order','pos_payments':'pos_payment','pos_order_lines':'pos_order_line','pos_pack_lots':'pos_pack_operation_lot','return_reason':'stock_scrap_reason_tag'}
ROLE={'Accounting Administrator':['account.group_account_manager'],'Accountant':['account.group_account_user'],'Invoicing':['account.group_account_invoice'],'Accounting Read-only':['account.group_account_readonly'],
 'Salesperson - Personal Pipeline':['sales_team.group_sale_salesman'],'Sales Manager':['sales_team.group_sale_manager'],'POS Cashier':['point_of_sale.group_pos_user'],'POS Manager':['point_of_sale.group_pos_manager'],
 'Inventory User':['stock.group_stock_user'],'Inventory Administrator':['stock.group_stock_manager'],'HR Officer':['hr.group_hr_user','hr_holidays.group_hr_holidays_manager'],'Employee':['base.group_user'],
 'Time Off Officer':['hr_holidays.group_hr_holidays_manager'],'Recruiter':['hr_recruitment.group_hr_recruitment_user'],'Fleet Manager':['fleet.fleet_group_manager'],'Purchase User':['purchase.group_purchase_user'],'Purchase Administrator':['purchase.group_purchase_manager'],
 'Manufacturing User':['mrp.group_mrp_user'],'Manufacturing Administrator':['mrp.group_mrp_manager'],'Maintenance Manager':['maintenance.group_equipment_manager'],'Project User':['project.group_project_user'],'Project Administrator':['project.group_project_manager'],
 'Timesheets - Own Timesheets':['hr_timesheet.group_hr_timesheet_user'],'Timesheets - All Timesheets':['hr_timesheet.group_hr_timesheet_approver'],'Timesheets Administrator':['hr_timesheet.group_timesheet_manager'],
 'Expenses - Team Approver':['hr_expense.group_hr_expense_team_approver'],'Expenses - All Approver':['hr_expense.group_hr_expense_user'],'Expenses Administrator':['hr_expense.group_hr_expense_manager']}
if __name__=='__main__':
    from rolemat import M,menu,code
    want=sys.argv[1] if len(sys.argv)>1 else ''; sect=sys.argv[2].split(',') if len(sys.argv)>2 else None
    for role,gs in ROLE.items():
        if want and want!='all' and role!=want: continue
        miss=[];extra=[];nomodel=[]
        for m in menu:
            if m['type']!=0 or m['name'].startswith(('TEST','ZZ')): continue
            if sect and m['section'] not in sect: continue
            model=ALIAS.get(m['alias'],m['alias']); live=M[role][m['id']]
            if model not in acl: nomodel.append(m['name']); continue
            (r,w,c,u),why=rights(gs,model); lr,lw,ld,la=[bool(x) for x in live[:4]]
            d=[]; e=[]
            if r and not lr: d.append('read')
            if w and not lw: d.append('change')
            if c and not la: d.append('add')
            if u and not ld: d.append('delete')
            if lr and not r: e.append('read')
            if lw and not w: e.append('change')
            if la and not c: e.append('add')
            if ld and not u: e.append('delete')
            if d: miss.append(f"{m['name']}: {'/'.join(d)}")
            if e: extra.append(f"{m['name']}: {'/'.join(e)}")
        print(f"\n=== {role} ({', '.join(gs)}) groups {len(closure(gs))}\n  LESS than Odoo ({len(miss)}): "+'; '.join(miss)+f"\n  MORE than Odoo ({len(extra)}): "+'; '.join(extra)+f"\n  no such model in 19.0: {len(nomodel)}")
