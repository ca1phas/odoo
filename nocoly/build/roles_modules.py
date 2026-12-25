#!/usr/bin/env python3
"""Roles for the modules built after Phase 1 — Purchase, Manufacturing, Repair, Maintenance, Project, Timesheets,
Expenses, Bank Statements / Reconciliation and Analytic Accounting (user, 21 Dec 2026: "新模块的角色权限添加 然后全部
把我添加成成员").

Until now every worksheet of those modules sat in every business role at HAP's own default for a worksheet added
after the role — own records only, no create, no readable view — so no business role could use them.

Three things, each read live first and safe to re-run (a second run writes nothing):

  1. **New roles**, one per Odoo security group of those modules (the group's own name in the description).
     Each cell is read off the module's `security/ir.model.access.csv` in `addons/`; a record rule HAP cannot hold
     becomes a **view** restriction where one fits (a purchase user's bills, the timesheet views) and is noted in
     DECISIONS.md where none does.
  2. **Existing roles extended** — only the worksheets named below are touched; every other sheet, field, view and
     member of the role is posted back exactly as it was read. Odoo gives repair orders to the stock groups, bank
     statements and analytic lines to the accounting groups, and own expenses, own maintenance requests and (by the
     approved plan) own timesheets to every employee.
  3. **Members**: the user is added to every role created or extended here — not to the other roles.

Steps (repo root, the CLI's interpreter):

    ~/.hap-venv/bin/python nocoly/build/roles_modules.py plan      # what would be written; writes nothing
    ~/.hap-venv/bin/python nocoly/build/roles_modules.py create    # new roles (create-fine), then reconcile
    ~/.hap-venv/bin/python nocoly/build/roles_modules.py extend    # existing roles, listed worksheets only
    ~/.hap-venv/bin/python nocoly/build/roles_modules.py members   # add the user to every role above
    ~/.hap-venv/bin/python nocoly/build/roles_modules.py check     # read every role back against this spec
    ~/.hap-venv/bin/python nocoly/build/roles_modules.py all       # create, extend, members, check

Nothing here deletes a role or removes a member.
"""
import json
import sys

import common as C
import hap
from roles import LEVEL_KEY, SHEET_SWITCHES, VIEW_RIGHTS, role_model, save_role_model, roles as live_roles

APP = hap.ids()['app']
APP_NAME = 'EMS'                     # the app's name since Dec 2026 (CLAUDE.md); checked live by guard()
MEMBER = 'f6e0fd6a-2667-4397-a758-e7333e49f24d'   # Boon Hong Chai (Travis), the user who asked to be added

# cells: (read, edit, delete) scope — 0 none · 20 own · 30 own and subordinates' · 100 all — and the create right
FULL, EDIT, WRITE, VIEW, OWN, TEAM = 'full', 'edit', 'write', 'view', 'own', 'team'
SCOPE = {
    FULL: ((100, 100, 100), True),
    EDIT: ((100, 100, 0), True),
    WRITE: ((100, 100, 0), False),
    VIEW: ((100, 0, 0), False),
    OWN: ((20, 20, 20), True),
    TEAM: ((30, 30, 30), True),
}
EXPORTERS = {'Accounting Administrator'}      # roles.py: export stays with Accounting Administrator alone

PRODUCT_READS = {'Contacts': VIEW, 'Products': VIEW, 'Product Variants': VIEW, 'Units & Packagings': VIEW,
                 'Product Categories': VIEW}
STOCK_READS = {'Warehouses': VIEW, 'Locations': VIEW, 'Operation Types': VIEW}
PURCHASE_USER = {
    'Purchase Orders': FULL, 'Purchase Order Lines': FULL,          # purchase.order(.line) group_purchase_user 1111
    'Vendor Pricelists': VIEW,                                      # product.supplierinfo base.group_user 1000
    **PRODUCT_READS, **STOCK_READS,
    'Taxes': VIEW, 'Fiscal Positions': VIEW, 'Incoterms': VIEW, 'Payment Terms': VIEW, 'Payment Term Lines': VIEW,
    'Journals': VIEW,                                               # account.journal group_purchase_user 1000
    'Transfer': FULL,                                               # purchase_stock: stock.picking 1111
    'Stock Moves': EDIT,                                            # purchase_stock: stock.move 1110
    'Invoices': FULL, 'Invoice Lines': EDIT,                        # account.move 1111 / .line 1110, vendor moves only
    'Analytic Distributions': EDIT,                                 # a line's analytic distribution (D6): as its line
}
MRP_READS = {**PRODUCT_READS, **STOCK_READS, 'Transfer': VIEW, 'Stock': VIEW, 'Lots & Serial Numbers': VIEW}
TIMESHEET_READS = {'Projects': VIEW, 'Tasks': VIEW, 'Analytic Accounts': VIEW, 'Employees': VIEW,
                   'Units & Packagings': VIEW, 'Project Stages': VIEW, 'Milestones': VIEW}
EXPENSE_READS = {'Employees': VIEW, 'Products': VIEW, 'Taxes': VIEW, 'Analytic Accounts': VIEW, 'Contacts': VIEW,
                 'Chart of Accounts': VIEW, 'Payment Method Lines': VIEW, 'Journals': VIEW,
                 'Invoices': VIEW,                                  # account.move team_approver 1000
                 'Analytic Lines': FULL}                            # account.analytic.line team_approver 1111

NEW = {
    'Purchase User': (
        'Odoo group purchase.group_purchase_user — "User". Requests for quotation and purchase orders, their '
        'receipts and their vendor bills. Reads vendors, products, vendor prices and the warehouse setup.',
        PURCHASE_USER),
    'Purchase Administrator': (
        'Odoo group purchase.group_purchase_manager — "Administrator". Everything a Purchase User does, plus vendor '
        'prices, price rules and editing vendors.',
        {**PURCHASE_USER, 'Vendor Pricelists': FULL, 'Contacts': EDIT, 'Price Rules': FULL, 'Pricelists': VIEW,
         'Chart of Accounts': VIEW}),
    'Manufacturing User': (
        'Odoo group mrp.group_mrp_user — "User". Manufacturing orders and their stock moves; reads bills of '
        'materials, operations and work centers. Give Inventory User as well: every Odoo manufacturing user is an '
        'inventory user.',
        {'Manufacturing Orders': FULL, 'Stock Moves': FULL, 'Work Centers': VIEW, 'Operations': VIEW,
         'Bills of Materials': VIEW, 'BoM Lines': VIEW, **MRP_READS,
         'Work Orders': FULL}),                                     # mrp.workorder group_mrp_user 1111 (D5)
    'Manufacturing Administrator': (
        'Odoo group mrp.group_mrp_manager — "Administrator". Everything a Manufacturing User does, plus bills of '
        'materials, operations, work centers and price rules.',
        {'Manufacturing Orders': FULL, 'Stock Moves': FULL, 'Work Centers': FULL, 'Operations': FULL,
         'Bills of Materials': FULL, 'BoM Lines': FULL, **MRP_READS, 'Contacts': EDIT, 'Price Rules': FULL,
         'Vendor Pricelists': VIEW, 'Work Orders': FULL}),          # mrp.workorder group_mrp_manager 1111 (D5)
    'Maintenance Manager': (
        'Odoo group maintenance.group_equipment_manager — "Equipment Manager". All equipment, equipment '
        'categories, maintenance teams and maintenance requests.',
        {'Equipment': FULL, 'Equipment Categories': FULL, 'Maintenance Teams': FULL, 'Maintenance Requests': FULL,
         'Employees': VIEW, 'Departments': VIEW, 'Contacts': VIEW}),
    'Project User': (
        'Odoo group project.group_project_user — "User". Works on tasks, task stages and milestones; reads projects, '
        'project stages, tags and analytic accounts.',
        {'Projects': VIEW, 'Tasks': FULL, 'Task Stages': FULL, 'Project Tags': VIEW, 'Analytic Accounts': VIEW,
         'Contacts': VIEW, 'Project Stages': VIEW, 'Milestones': FULL}),
    'Project Administrator': (
        'Odoo group project.group_project_manager — "Administrator". Everything in Project: projects, tasks, '
        'stages, project stages, milestones, tags, their analytic accounts and analytic lines.',
        {'Projects': FULL, 'Tasks': FULL, 'Task Stages': FULL, 'Project Tags': FULL, 'Analytic Accounts': FULL,
         'Project Stages': FULL, 'Milestones': FULL,
         'Analytic Lines': FULL, 'Contacts': VIEW, 'Employees': VIEW, 'Units & Packagings': VIEW,
         'Product Variants': VIEW, 'Chart of Accounts': VIEW}),
    'Timesheets - Own Timesheets': (
        'Odoo group hr_timesheet.group_hr_timesheet_user — "User: own timesheets only". Records and changes '
        'their own timesheets.',
        {'Analytic Lines': OWN, **TIMESHEET_READS}),
    'Timesheets - All Timesheets': (
        'Odoo group hr_timesheet.group_hr_timesheet_approver — "User: all timesheets". Sees and changes everyone\'s '
        'timesheets.',
        {'Analytic Lines': FULL, **TIMESHEET_READS}),
    'Timesheets Administrator': (
        'Odoo group hr_timesheet.group_timesheet_manager — "Administrator". Everyone\'s timesheets; give HR Officer '
        'as well, as Odoo does.',
        {'Analytic Lines': FULL, **TIMESHEET_READS}),
    'Expenses - Team Approver': (
        'Odoo group hr_expense.group_hr_expense_team_approver — "Team Approver". Approves and changes the '
        'expenses of their own team (themselves and the people below them).',
        {'Expenses': TEAM, **EXPENSE_READS}),
    'Expenses - All Approver': (
        'Odoo group hr_expense.group_hr_expense_user — "All Approver". Approves and changes every expense.',
        {'Expenses': FULL, **EXPENSE_READS}),
    'Expenses Administrator': (
        'Odoo group hr_expense.group_hr_expense_manager — "Administrator". Every expense, and the expense '
        'activity types.',
        {'Expenses': FULL, **EXPENSE_READS, 'Activity Types': FULL}),
}

REPAIR_STOCK = {'Repair Orders': FULL, 'Repair Parts': FULL, 'Repair Tags': FULL,      # repair: stock user 1111
                'Manufacturing Orders': VIEW, 'Bills of Materials': VIEW, 'BoM Lines': VIEW,  # mrp: stock user 1000
                'Purchase Orders': VIEW, 'Purchase Order Lines': VIEW}                    # purchase_stock 1000
EXTEND = {
    'Inventory User': REPAIR_STOCK,
    'Inventory Administrator': REPAIR_STOCK,
    # Analytic Distributions (D6) take their invoice line's cells (account.move.line invoice 1111, readonly 1000).
    # account: bank statement(.line) group_account_basic 1111, invoice/readonly 1000; analytic account
    # group_account_user 1111, base user 1000; analytic line invoice 1111, readonly 1000; purchase order(.line)
    # invoice 1100, readonly 1000; hr.expense invoice 1110. Delete stays with Accounting Administrator (roles.py).
    'Accounting Administrator': {'Bank Statements': FULL, 'Bank Transactions': FULL, 'Bank Reconciliation Lines': FULL,
                                 'Analytic Accounts': FULL, 'Analytic Lines': FULL, 'Purchase Orders': WRITE,
                                 'Purchase Order Lines': WRITE, 'Expenses': EDIT, 'Analytic Distributions': FULL},
    'Accountant': {'Bank Statements': EDIT, 'Bank Transactions': EDIT, 'Bank Reconciliation Lines': EDIT,
                   'Analytic Accounts': EDIT, 'Analytic Lines': EDIT, 'Purchase Orders': WRITE,
                   'Purchase Order Lines': WRITE, 'Expenses': EDIT, 'Analytic Distributions': EDIT},
    'Invoicing': {'Bank Statements': VIEW, 'Bank Transactions': VIEW, 'Bank Reconciliation Lines': VIEW,
                  'Analytic Accounts': VIEW, 'Analytic Lines': EDIT, 'Purchase Orders': WRITE,
                  'Purchase Order Lines': WRITE, 'Expenses': EDIT, 'Analytic Distributions': EDIT},
    'Accounting Read-only': {'Bank Statements': VIEW, 'Bank Transactions': VIEW, 'Bank Reconciliation Lines': VIEW,
                             'Analytic Accounts': VIEW, 'Analytic Lines': VIEW, 'Purchase Orders': VIEW,
                             'Purchase Order Lines': VIEW, 'Expenses': VIEW, 'Analytic Distributions': VIEW},
    # every employee (base.group_user): own expenses 1111, own maintenance requests 1111, equipment, categories
    # and teams 1000, analytic accounts 1000, project and task 1000, project stages and milestones 1000 (D4); own
    # timesheets by the approved plan
    'Employee': {'Expenses': OWN, 'Maintenance Requests': OWN, 'Equipment': VIEW, 'Equipment Categories': VIEW,
                 'Maintenance Teams': VIEW, 'Analytic Lines': OWN, 'Projects': VIEW, 'Tasks': VIEW,
                 'Analytic Accounts': VIEW, 'Products': VIEW, 'Taxes': VIEW, 'Project Stages': VIEW, 'Milestones': VIEW},
}

# Views a role may use on a worksheet, where Odoo's record rule narrows the records (the rest of the sheet's views are
# switched off for that role). A role with no entry here keeps every view of the sheet.
TIMESHEET_VIEWS = ['Timesheets', 'My Timesheets']        # hr_timesheet rules: project_id != False
PUBLIC_EMPLOYEES = ['Employees (public)']                # as the Employee role already reads Employees
VIEWS = {
    **{(r, 'Invoices'): ['Bills'] for r in ('Purchase User', 'Purchase Administrator')},
    **{(r, 'Analytic Lines'): TIMESHEET_VIEWS for r in ('Timesheets - Own Timesheets', 'Timesheets - All Timesheets',
                                                         'Timesheets Administrator', 'Employee')},
    **{(r, 'Employees'): PUBLIC_EMPLOYEES for r in ('Timesheets - Own Timesheets', 'Timesheets - All Timesheets',
                                                     'Timesheets Administrator', 'Expenses - Team Approver',
                                                     'Expenses - All Approver', 'Expenses Administrator',
                                                     'Maintenance Manager', 'Project Administrator')},
}


def view_rights(view_name, allowed, levels):
    """A view's read / edit / remove switches for a cell. HAP raises a level of 0 to 20 on save while any view of
    the sheet still allows that right (measured 21 Dec 2026: a read-only cell read back 100/20/20), so a view allows
    editing or removing only where the cell's level does — as the existing roles store it."""
    on = allowed is None or view_name in allowed
    _, edit, delete = levels
    return {'canRead': on, 'canEdit': on and edit > 0, 'canRemove': on and delete > 0}


def sheets_by_name():
    """{worksheet name: id} over every section and sub-section, and the app's name. `hap app info` lists a
    sub-section as one item without its worksheets, so this reads HomeApp/GetApp, which nests them."""
    from hap_cli.core.session import Session
    app = Session.load(None).api_call('HomeApp', 'GetApp', {'appId': APP, 'getSection': True})
    out = {}

    def walk(section):
        for i in section.get('workSheetInfo') or []:
            if i.get('type') == 0:
                if i['workSheetName'] in out:
                    sys.exit(f'two worksheets are named {i["workSheetName"]!r}')
                out[i['workSheetName']] = i['workSheetId']
        for child in section.get('childSections') or []:
            walk(child)
    for section in app.get('sections') or []:
        walk(section)
    return out, app.get('name')


def guard():
    sheets, name = sheets_by_name()
    if name != APP_NAME:
        sys.exit(f'the app {APP} is named {name!r}, not {APP_NAME!r} — stopping')
    named = {w for m in list(NEW.values()) for w in m[1]} | {w for m in EXTEND.values() for w in m}
    missing = sorted(named - set(sheets))
    if missing:
        sys.exit(f'worksheets missing from the app: {missing}')
    live = {r['name'] for r in live_roles()}
    gone = sorted(set(EXTEND) - live)
    if gone:
        sys.exit(f'roles to extend are missing: {gone}')
    print(f'  guard: {name}, {len(sheets)} worksheets, {len(live)} roles')
    return sheets


def by_name():
    rs = live_roles()
    names = [r['name'] for r in rs]
    if len(names) != len(set(names)):
        sys.exit(f'two roles share a name: {sorted(names)}')
    return {r['name']: r for r in rs}


def reconcile(role, role_id, description, matrix, sheets, dry=False):
    """Bring the named worksheets of one role (and its description, when given) up to this spec, and nothing else.
    Returns the list of what changed (or would change, with dry)."""
    model = role_model(role_id)
    changed = []
    if description is not None and (model.get('description') or '') != description:
        model['description'] = description
        changed.append('description')
    by_id = {s['sheetId']: s for s in model.get('sheets') or []}
    want_export = role in EXPORTERS
    for worksheet, cell in matrix.items():
        sheet = by_id.get(sheets[worksheet])
        if not sheet:
            sys.exit(f'{role}: the role has no entry for {worksheet}')
        levels, add = SCOPE[cell]
        for right, level in zip(('read', 'edit', 'delete'), levels):
            if sheet.get(LEVEL_KEY[right]) != level:
                sheet[LEVEL_KEY[right]] = level
                changed.append(f'{worksheet}.{LEVEL_KEY[right]}')
        if bool(sheet.get('canAdd')) != add:
            sheet['canAdd'] = add
            changed.append(f'{worksheet}.canAdd')
        for key, value in {**SHEET_SWITCHES, 'worksheetExport': want_export}.items():
            if bool((sheet.get(key) or {}).get('enable')) != value:
                sheet.setdefault(key, {'enable': False, 'range': 1, 'allowExport': False})
                sheet[key]['enable'] = value
                changed.append(f'{worksheet}.{key}')
        allowed = VIEWS.get((role, worksheet))
        names = [v['viewName'] for v in sheet.get('views') or []]
        if allowed and not set(allowed) <= set(names):
            sys.exit(f'{role}/{worksheet}: views {sorted(set(allowed) - set(names))} not found in {names}')
        for view in sheet.get('views') or []:
            for key, on in view_rights(view['viewName'], allowed, levels).items():
                if bool(view.get(key)) != on:
                    view[key] = on
                    changed.append(f'{worksheet}.{view["viewName"]}.{key}')
    if dry or not changed:
        return changed
    save_role_model(role_id, model)
    wrong = problems(role, role_id, description, matrix, sheets)
    if wrong:
        sys.exit(f'{role}: read back wrong: {json.dumps(wrong, ensure_ascii=False)[:1500]}')
    print(f'  {role}: wrote {len(changed)} settings on {sorted({c.split(".")[0] for c in changed})}')
    return changed


def problems(role, role_id, description, matrix, sheets):
    """What in the live role differs from this spec, for the named worksheets."""
    model = role_model(role_id)
    out = {}
    if description is not None and (model.get('description') or '') != description:
        out['description'] = model.get('description')
    by_id = {s['sheetId']: s for s in model.get('sheets') or []}
    want_export = role in EXPORTERS
    for worksheet, cell in matrix.items():
        sheet = by_id.get(sheets[worksheet], {})
        levels, add = SCOPE[cell]
        allowed = VIEWS.get((role, worksheet))
        got = (tuple(sheet.get(LEVEL_KEY[r]) for r in ('read', 'edit', 'delete')), bool(sheet.get('canAdd')),
               {k: bool((sheet.get(k) or {}).get('enable')) for k in (*SHEET_SWITCHES, 'worksheetExport')},
               {v['viewName']: {k: bool(v.get(k)) for k in VIEW_RIGHTS} for v in sheet.get('views') or []})
        want = (levels, add, {**SHEET_SWITCHES, 'worksheetExport': want_export},
                {v['viewName']: view_rights(v['viewName'], allowed, levels) for v in sheet.get('views') or []})
        if got != want or not sheet:
            out[worksheet] = {'got': got, 'want': want}
    return out


def intent(matrix, sheets):
    """The create-fine --worksheet-permissions intent: the role's worksheets with their scope and create right."""
    out = []
    for worksheet, cell in matrix.items():
        (r, e, d), add = SCOPE[cell]
        out.append({'worksheetId': sheets[worksheet], 'recordDataScope': {'read': r, 'edit': e, 'delete': d},
                    'recordActions': {'add': add}, 'worksheetActions': {'export': False}})
    return out


def step_plan():
    sheets = guard()
    live = by_name()
    for role, (description, matrix) in NEW.items():
        if role not in live:
            print(f'  plan: {role}: would be created with {len(matrix)} worksheets')
        else:
            ch = reconcile(role, live[role]['roleId'], description, matrix, sheets, dry=True)
            print(f'  plan: {role}: {sorted({c.split(".")[0] for c in ch}) or "nothing to write"}')
    for role, matrix in EXTEND.items():
        ch = reconcile(role, live[role]['roleId'], None, matrix, sheets, dry=True)
        print(f'  plan: {role} (extend): {sorted({c.split(".")[0] for c in ch}) or "nothing to write"}')


def step_create():
    sheets = guard()
    for role, (description, matrix) in NEW.items():
        live = by_name()
        if role not in live:
            hap.run('app', 'role', 'create-fine', APP, '-n', role, '-d', description,
                    '--worksheet-permissions', json.dumps(intent(matrix, sheets), ensure_ascii=False))
            live = by_name()
            if role not in live:
                sys.exit(f'{role}: created but not in the role list')
            print(f'  {role}: created {live[role]["roleId"]}')
        C.remember('roles', role, live[role]['roleId'])
        reconcile(role, live[role]['roleId'], description, matrix, sheets)


def step_extend():
    sheets = guard()
    live = by_name()
    for role, matrix in EXTEND.items():
        if not reconcile(role, live[role]['roleId'], None, matrix, sheets):
            print(f'  {role}: already as specified')


def step_members():
    live = by_name()
    for role in [*NEW, *EXTEND]:
        r = live.get(role)
        if not r:
            sys.exit(f'{role}: not in the app — run create first')
        if any(u.get('accountId') == MEMBER for u in r.get('users') or []):
            print(f'  {role}: member already')
            continue
        hap.run('app', 'role', 'add-member', r['roleId'], '--user-ids', MEMBER, '-a', APP)
        back = by_name()[role]
        if not any(u.get('accountId') == MEMBER for u in back.get('users') or []):
            sys.exit(f'{role}: add-member answered, but the member is not in the role')
        print(f'  {role}: member added')


def step_check():
    sheets = guard()
    live = by_name()
    bad = 0
    for role, (description, matrix) in NEW.items():
        if role not in live:
            print(f'  {role}: MISSING'); bad += 1; continue
        p = problems(role, live[role]['roleId'], description, matrix, sheets)
        m = any(u.get('accountId') == MEMBER for u in live[role].get('users') or [])
        print(f'  {role}: {"ok" if not p else "DIFFERS " + json.dumps(p, ensure_ascii=False)[:600]}'
              f'{"" if m else " · user not a member"}')
        bad += bool(p) + (not m)
    for role, matrix in EXTEND.items():
        p = problems(role, live[role]['roleId'], None, matrix, sheets)
        m = any(u.get('accountId') == MEMBER for u in live[role].get('users') or [])
        print(f'  {role} (extended): {"ok" if not p else "DIFFERS " + json.dumps(p, ensure_ascii=False)[:600]}'
              f'{"" if m else " · user not a member"}')
        bad += bool(p) + (not m)
    print(f'  check: {"all as specified" if not bad else f"{bad} differences"}')
    return bad


def step_all():
    for step in (step_create, step_extend, step_members):
        print(f'\n── {step.__name__[5:]} ' + '─' * 60)
        step()
    print('\n── check ' + '─' * 60)
    return step_check()


STEPS = {'plan': step_plan, 'create': step_create, 'extend': step_extend, 'members': step_members,
         'check': step_check, 'all': step_all}

if __name__ == '__main__':
    step = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if step not in STEPS:
        raise SystemExit(f"Unknown step {step!r}; choose from {', '.join(STEPS)}")
    result = STEPS[step]()
    sys.exit(1 if isinstance(result, int) and result else 0)
