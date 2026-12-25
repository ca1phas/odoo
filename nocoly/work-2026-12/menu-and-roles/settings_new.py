"""The page Settings as it could be: all settings on one page, one card per module in the order of the sidebar, same icons as the sidebar."""
import json, sys, uuid, copy
sys.path.insert(0, '/tmp/claude-0/s/904649822862/scratchpad/nav')
D = '/tmp/claude-0/s/904649822862/scratchpad/nav/'
COLS = [
 [('CRM', '#2196f3', ['Sales Teams', 'Stages', 'CRM Tags', 'Lost Reasons', 'Sources', 'Mediums', 'Campaigns']),
  ('Point of Sale', '#7b5ea7', ['POS Configs', 'POS Terminals', 'POS Payment Methods', 'POS Categories', 'Product Combos', 'Coins & Bills', 'POS Presets', 'POS Notes', 'POS Printers']),
  ('Products', '#00897b', ['Products', 'Product Categories', 'Attributes', 'Product Tags', 'Units & Packagings', 'Packaging Barcodes', 'Pricelists', 'Vendor Pricelists']),
  ('Manufacturing', '#546e7a', ['Work Centers', 'Operations', 'Work Center Tags', 'Productivity Losses']),
  ('Repairs & Maintenance', '#ef6c00', ['Repair Tags', 'Maintenance Teams', 'Equipment Categories', 'Maintenance Stages'])],
 [('Invoicing', '#2e7d32', ['Chart of Accounts', 'Taxes', 'Journals', 'Fiscal Positions', 'Payment Terms', 'Reminder Levels', 'Currencies', 'Currency Rates', 'Rounding Methods', 'Reconciliation Models', 'Bank File Layouts', 'Analytic Accounts', 'Incoterms', 'MyInvois Setup']),
  ('Contacts', '#1565c0', ['Companies', 'Contact Tags', 'Industries', 'Bank Accounts', 'Countries', 'States', 'Country Groups']),
  ('Project', '#5e35b1', ['Project Stages', 'Task Stages', 'Personal Stages', 'Project Tags', 'Project Roles']),
  ('Fleet', '#c62828', ['Manufacturers', 'Models', 'Model Categories', 'Vehicle States', 'Vehicle Tags', 'Service Types'])],
 [('Inventory', '#ad6800', ['Warehouses', 'Locations', 'Operation Types', 'Routes', 'Reordering Rules', 'Putaway Rules', 'Delivery Methods', 'Delivery Price Rules', 'Package Types', 'Storage Categories', 'Scrap Reasons', 'Return Reasons']),
  ('Employees', '#00838f', ['Departments', 'Job Positions', 'Work Locations', 'Working Schedules', 'Employment Types', 'Salary Structure Types', 'Employee Tags', 'Departure Reasons']),
  ('Time Off', '#6a994e', ['Time Off Types', 'Accrual Plans', 'Public Holidays', 'Mandatory Days']),
  ('Recruitment', '#8e24aa', ['Recruitment Stages', 'Recruitment Sources', 'Job Boards', 'Applicant Tags', 'Job Tags', 'Refuse Reasons', 'Degrees']),
  ('Activities', '#455a64', ['Activity Types', 'Activity Plans'])]]
LABEL = {'Salary Structure Types': 'Salary Structures'}      # only the text on the button, so that it is not cut off
def build(raw, items, direction=2, style=1, per=2, head=65, rowh=70, pad=10, w=16, font=16.0, btn=2, width=1):
    """items: name -> (id, icon, type) of the live sidebar"""
    old = {b['name']: b for c in raw['components'] if c['type'] == 4 for b in c['button']['buttonList']}; groups = [c for c in raw['components'] if c['type'] == 4]
    comps, used = [], 0
    for x, col in enumerate(COLS):
        y = 0
        for title, color, names in col:
            t = copy.deepcopy(groups[used]) if used < len(groups) else {**copy.deepcopy(groups[0]), 'id': str(uuid.uuid4())}; used += 1
            for k in ('sectionId', 'tabId'): t.pop(k, None)
            rows = -(-len(names) // per); h = -(-(head + rows * rowh + pad) // 25); bl = []
            for n in names:
                i, icon, typ = items[n]; b = copy.deepcopy(old.get(n) or {**old['Sales Teams'], 'id': uuid.uuid4().hex[:24], 'name': n, 'viewId': ''})
                b.update(name=LABEL.get(n, n), value=i, color=color, config={**(b.get('config') or {}), 'icon': icon, 'iconUrl': f'https://www.nocoly.com/file/mdpub/customIcon/{icon}.svg'}); bl.append(b)
            t['web'].update(title=title, titleVisible=False, layout={'x': x * w, 'y': y, 'w': w, 'h': h, 'minW': 2, 'minH': 2}); t['title'] = title
            t['button'].update(id=str(uuid.uuid4()) if used > len(groups) else t['button']['id'], title=title, count=per, mobileCount=2, style=style, width=width, buttonList=bl)
            t['button']['config'].update(direction=float(direction), btnType=float(btn)); t['button']['config']['titleStyles']['fontSize'] = font
            comps.append(t); y += h
    return comps
if __name__ == '__main__':
    import nav
    S = nav.live(); items = {n: (v[0][2]['workSheetId'], v[0][2]['icon'], v[0][2]['type']) for n, v in nav.where(S).items()}
    raw = json.load(open(D + 'settings_raw.json')); miss = [n for c in COLS for _, _, l in c for n in l if n not in items]; assert not miss, miss
    now = {b['name'] for c in raw['data']['components'] if c['type'] == 4 for b in c['button']['buttonList']}; plan = [n for c in COLS for _, _, l in c for n in l]
    if '-v' in sys.argv: print(len(plan), 'buttons, twice:', [n for n in set(plan) if plan.count(n) > 1], '| on the page today but not in the plan:', sorted(now - set(plan)), '| new:', sorted(set(plan) - now))
    o = {k: float(v) if '.' in v else int(v) for k, v in (a.split('=') for a in sys.argv[1:] if '=' in a)}
    raw['data']['components'] = build(raw['data'], items, **o); json.dump(raw, open(D + 'settings_proposal.json', 'w'), ensure_ascii=False)
