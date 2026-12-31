"""The custom buttons of EMS: one look, one order, menus (Travis, 25 Dec 2026; worksheets/45-buttons.md).

    python3 nocoly/build/buttons.py check                    what does not follow the rules: a button without look or place, a view in another order
    python3 nocoly/build/buttons.py look ["Orders|Leads"]    colour and icon of the buttons, as LOOK says
    python3 nocoly/build/buttons.py order ["Orders|Leads"]   order and menus on the record page and above ticked rows, as ORDER says
    python3 nocoly/build/buttons.py roles ["Orders"]         which roles may press each button (only reads)
    python3 nocoly/build/buttons.py callers "Reordering Rules > Order"    BEFORE DELETING a button: the workflow it carries and who runs that workflow
                                                                         (only reads, about a minute). HAP deletes the workflow together with the button.

A new button: add its name to LOOK and, on a worksheet named in ORDER, its place there; run check, look, order. Then close it for the roles that
should not have it (BUILDING.md). Changes only colour, icon and the two settings of a view, reads everything back and stops when anything else
moved; what was there goes to nocoly/build/backups/ (not committed). A second run saves nothing. Needs hap-cli and the profile `nocoly`."""
import concurrent.futures as cf, copy, datetime, json, os, sys, time, uuid
from hap_cli.core.session import Session
from hap_cli.core.workflow import get_process_list

APP = '6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9'
BACKUPS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'backups')
s = Session.load('nocoly')

# ---------- the rules ----------
# six colours: next step, finish or approve, helper, activity, careful (takes something back), stop (ends or removes)
GO,OK,TOOL,PLAN,CARE,STOP='#1668DC','#15803D','#546E7A','#875A7B','#C2570C','#D92D20'
MEANING={GO:'next step',OK:'finish or approve',TOOL:'look up, print, small help',PLAN:'plan an activity',CARE:'careful: takes something back',STOP:'stop: ends or removes'}
S=lambda n:f'sys_{n}_svg'
CHECK,SHIELD,SEAL,ALL=S('16_1_checked'),S('10_3_security_checked'),S('1_7_approval'),'done_all'
PLANE,MAIL,BELL,PRINT=S('10_12_paper_plane'),S('letter_office'),S('10_7_bell'),S('8_5_print'); CAL,ROAD,CLOCK=S('4_1_calendar'),S('roadmap_symbol'),S('4_2_clock')
BILL,MONEY,MOVE,BACK,X,TRASH=S('bill_finance'),S('3_3_paper_money'),S('money-transfer_finance'),S('reply_office'),'cancel',S('10_9_trash'); COPY,DOC,PEN,PLUS=S('copy_symbol'),S('1_6_document'),S('pen_object'),S('plus')
AGAIN,CALC,CART,TRUCK,LOCK,KEY=S('refresh_symbol'),S('1_4_calculator'),S('13_3_shopping_cart_loaded'),S('7_1_truck'),S('10_2_lock'),S('icense-key_symbol'); JOIN,SPLIT,LIST,TOOLS=S('connect_symbol'),S('decision-process_symbol'),S('bullet-list_office'),S('11_2_maintenance')
BOX,FACTORY,FIND,ERASE,BOOK,CLOUD=S('13_2_shopping_bag'),S('18_2_factory'),S('zoom_office'),S('eraser2_symbol'),S('12_2_book'),S('15_6_cloud'); PERCENT,STAR,FOLDER,LAYERS=S('percentage_finance'),S('10_5_star'),S('folder-add_office'),S('floors_symbol'); ARCH,OUT,SWAP='sys_backup_office_svg','restore2','swap_horiz'
LOOK={
 # Archive and the like, the same in every worksheet
 'Archive':(CARE,ARCH),'Unarchive':(GO,OUT),'Schedule Activity':(PLAN,CAL),'Launch Plan':(PLAN,ROAD),'Apply Activity Plan':(PLAN,ROAD),'Cancel':(STOP,X),'Confirm':(GO,CHECK),'Validate':(OK,SHIELD),'Approve':(OK,SEAL),'Refuse':(STOP,X),'Merge':(CARE,JOIN),'Duplicate':(TOOL,COPY),
 'Reset to Draft':(CARE,BACK),'Set to Draft':(CARE,BACK),'Set to Quotation':(CARE,BACK),'Reset':(CARE,BACK),'Back to Approval':(CARE,BACK),'Restore':(GO,OUT),'Reopen Request':(GO,OUT),'Reactivate':(GO,OUT),'Compute':(TOOL,CALC),'Compute Cost from Bill':(TOOL,CALC),
 # CRM and sales
 'Won':(OK,S('2_6_trophy')),'Lost':(STOP,'close'),'New':(GO,PLUS),'Qualified':(GO,S('10_6_thumbs_up')),'Proposition':(GO,DOC),'New Quotation':(GO,S('1_5_create_new')),'New Quotation…':(GO,S('1_5_create_new')),'Send':(GO,PLANE),'Mark as Sent':(TOOL,MAIL),'Unmark as Sent':(CARE,BACK),
 'Apply Discount':(TOOL,S('coupon_finance')),'Share for Signature':(TOOL,S('signature_symbol')),'Create Invoice':(GO,BILL),'Create Invoices':(GO,BILL),'Invoice':(GO,BILL),'Down Payment':(GO,PERCENT),'Add Shipping':(TOOL,TRUCK),'Remove Shipping':(CARE,TRUCK),'Send Pro-Forma Invoice':(TOOL,S('newsletter_office')),
 # Point of Sale
 'Open Session':(GO,S('13_1_shop')),'Confirm Opening':(OK,CHECK),'Close & Reconcile':(OK,LOCK),'Cash In / Out':(TOOL,S('3_1_coins')),'Accept Difference & Close':(CARE,CHECK),'Cancel Session':(STOP,X),'Consolidate Orders':(TOOL,LAYERS),'Deliver & Post Inventory':(OK,TRUCK),'Register Payment':(OK,MONEY),'Validate Order':(OK,SHIELD),'Refund':(CARE,S('currency-exchange_finance')),'Send Receipt':(TOOL,PLANE),'Cancel Order':(STOP,X),
 # Purchase
 'Confirm Order':(GO,CHECK),'Send RFQ':(GO,PLANE),'Send PO':(GO,PLANE),'Approve Order':(OK,SEAL),'Acknowledge':(TOOL,S('2_5_handshake')),'Lock':(TOOL,LOCK),'Unlock':(CARE,KEY),'Send Reminder':(TOOL,BELL),'Create Bill':(GO,BILL),'Print RFQ':(TOOL,PRINT),
 # Inventory
 'Moves':(TOOL,LIST),'Returns':(TOOL,LIST),'Batch':(TOOL,LAYERS),'Transfers':(TOOL,LIST),'Stock Moves':(TOOL,LIST),'Detailed Operations':(TOOL,LIST),'Stock Operation':(TOOL,LIST),'Routes':(TOOL,S('crossroad_place')),'Locations':(TOOL,S('9_1_map_marker')),'Location':(TOOL,S('9_1_map_marker')),'Putaway Rules':(TOOL,LIST),'Products':(TOOL,LIST),
 'Add a Product':(TOOL,PLUS),'Mark as To Do':(GO,S('todo_office')),'Check Availability':(GO,FIND),'Check availability':(GO,FIND),'Unreserve':(CARE,BACK),'Cancel Transfer':(STOP,X),'Cancel / Detach':(STOP,X),'Create Backorder':(GO,S('delivery-time_traffic')),'No Backorder':(STOP,X),'Create Return':(CARE,BACK),'Return All':(TOOL,ALL),'Return for Exchange':(CARE,SWAP),
 'Clear':(CARE,ERASE),'Put In Pack':(TOOL,BOX),'Unpack':(CARE,BOX),'Allocation':(TOOL,S('pins_traffic')),'Assign All':(TOOL,ALL),'Assign':(TOOL,CHECK),'Unassign':(CARE,BACK),'Print Labels':(TOOL,PRINT),'Print':(TOOL,PRINT),'Sign':(GO,S('signature_symbol')),'Scrap':(STOP,TRASH),'Continue Scrap':(STOP,TRASH),'Split':(TOOL,SPLIT),'Add to Batch':(TOOL,LAYERS),'Add to Wave':(TOOL,LAYERS),'Create Repair':(TOOL,TOOLS),
 'Send to Shipper':(GO,TRUCK),'Update Tracking':(TOOL,S('9_1_map_marker')),'Route in Google Maps':(TOOL,ROAD),'Cancel Shipment':(STOP,X),'Print Return Label':(TOOL,PRINT),'Generate Serials / Lots':(TOOL,S('hash-mark_finance')),'Revert Inventory Adjustment':(CARE,BACK),'Delete Line':(STOP,TRASH),'Snooze':(TOOL,S('4_3_alarm_clock')),'Undo Manual Quantity':(CARE,BACK),'Refresh Replenishment':(TOOL,AGAIN),'Order':(GO,CART),'Order one – do not delete':(GO,CART),'Order To Max':(GO,CART),'Automate':(TOOL,S('gear1_office')),'Replenish':(GO,CART),'Add a Capacity':(TOOL,PLUS),
 'Count':(GO,S('math_office')),'Apply':(OK,CHECK),'Apply All':(OK,ALL),'Set to Quantity On Hand':(TOOL,S('18_5_warehouse')),'Set to 0':(CARE,ERASE),'Request a Count':(TOOL,CAL),'Relocate':(TOOL,S('9_1_map_marker')),'Refresh Contents':(TOOL,AGAIN),'Traceability':(TOOL,S('blockchain_symbol')),'Replenishment Information':(TOOL,S('info-point_people')),'Forecast Report':(TOOL,S('chart-growth_finance')),'Routes Report':(TOOL,S('distance_activity')),'Choose Serial Numbers':(TOOL,S('hash-mark_finance')),'Update extra prices':(CARE,AGAIN),
 # Manufacturing, repair, maintenance, fleet
 'Produce':(OK,FACTORY),'Produce All':(OK,FACTORY),'Change Quantity':(TOOL,PEN),'Plan':(PLAN,CAL),'Unplan':(CARE,BACK),'Update BoM':(TOOL,AGAIN),'Start':(GO,'play_arrow'),'Pause':(CARE,CLOCK),'Done':(OK,ALL),'Unbuild':(CARE,S('12_4_puzzle')),'Overview':(TOOL,S('hierarchy_symbol')),'Block':(CARE,LOCK),'Unblock':(GO,KEY),
 'Confirm Repair':(GO,CHECK),'Start Repair':(GO,TOOLS),'End Repair':(OK,ALL),'Cancel Repair':(STOP,X),'Create Quotation':(GO,S('1_5_create_new')),'Apply New Driver':(GO,S('1_11_car')),'Email the Drivers':(TOOL,PLANE),'Close':(STOP,X),'Renew':(GO,AGAIN),'Mark as Done':(OK,ALL),
 # Invoicing and bank
 'Pay':(OK,MONEY),'Register Payments':(OK,MONEY),'Generate a Payment Link':(TOOL,S('credit-card_finance')),'Update Taxes and Accounts':(TOOL,PERCENT),'Credit Note':(CARE,BACK),'Debit Note':(CARE,S('folder-money_office')),'Send To MyInvois':(GO,CLOUD),'Submit To MyInvois':(GO,CLOUD),'Request Cancel':(STOP,X),'Cancel Submission':(STOP,X),'Update MyInvois Status':(TOOL,AGAIN),'Update Submission Status':(TOOL,AGAIN),
 'Switch into invoice/credit note':(CARE,SWAP),'Add':(TOOL,PLUS),'Purchase Matching':(TOOL,JOIN),'Unmatch':(CARE,BACK),'Reverse Entry':(CARE,SWAP),'Create Landed Costs':(TOOL,S('anchor_traffic')),'Review':(OK,S('10_10_visible')),'Add to Purchase Order':(TOOL,CART),'Reject':(STOP,X),'Send Statement':(TOOL,PLANE),'Statement of Account':(TOOL,S('bank-statement_finance')),
 'Generate Entries':(GO,BOOK),'Make Closing Entry':(GO,BOOK),'Move to Another Period':(CARE,CAL),'Reconcile':(OK,JOIN),'Unreconcile':(CARE,BACK),'Consolidate Invoices':(TOOL,LAYERS),'Transfer Money':(TOOL,MOVE),'Load File':(GO,FOLDER),'Validate one – do not delete':(OK,SHIELD),'Bank Charges':(TOOL,S('3_2_money_box')),'Interest':(TOOL,PERCENT),'Write Off':(CARE,ERASE),'Propose Again':(TOOL,S('wand_office')),
 'Delete Transaction':(STOP,TRASH),'Remove Line':(STOP,TRASH),'Remove Share':(STOP,TRASH),'Delete Hours':(STOP,TRASH),
 # Expenses, people, projects, contacts
 'Submit':(GO,PLANE),'Post Journal Entries':(OK,BOOK),'Cap Reimbursement to Policy':(CARE,S('measure-big_office')),'Delete Expense':(STOP,TRASH),'Cancel Departure':(CARE,BACK),'Generate':(GO,S('gear1_office')),'Create Employee':(GO,S('5_4_contact_card')),'Add to Pool':(TOOL,S('6_1_user_group')),'Apply to Jobs':(TOOL,S('8_3_briefcase')),'Meeting':(PLAN,S('17_1_meeting')),'New Talent':(GO,PLUS),
 'New Update':(GO,S('8_1_news')),'Create Project':(GO,FOLDER),'Add to Favourites':(TOOL,STAR),'Remove from Favourites':(CARE,STAR),'Create Task':(GO,S('todo_office')),'Work Out Again':(TOOL,AGAIN),'Merge Contacts':(CARE,JOIN),'Test Connection':(TOOL,S('plug_symbol')),'Reschedule':(PLAN,CAL),'Mark Done':(OK,ALL)}
ONLY={('Contacts','Validate'):(TOOL,SHIELD),('Transfers','Validate'):(OK,SHIELD),('Scrap','Confirm'):(STOP,TRASH),('Payments','Send Receipt'):(TOOL,PLANE),('Stock','Clear'):(CARE,ERASE),('Expenses','Split'):(TOOL,SPLIT)}

# the order on the page; ('name', 'icon', [buttons]) is a menu. A worksheet that is not named here follows the colours: next step, finish, helper, activity, careful, stop
ACT=('Activities','sys_4_1_calendar',['Schedule Activity','Launch Plan'])
ORDER={
'Transfers':['Mark as To Do','Check Availability','Validate','Create Backorder','No Backorder','Send to Shipper','Print Return Label','Lock','Sign','Create Return','Create Repair',('Goods','sys_13_2_shopping_bag',['Add a Product','Put In Pack','Split','Allocation','Assign All','Add to Batch']),('This Return','sys_reply_office',['Return All','Clear','Return for Exchange']),'Print Labels',('Show','sys_bullet-list_office',['Moves','Traceability','Returns','Batch','Update Tracking']),'Schedule Activity',('Undo or Stop','sys_16_2_error',['Unreserve','Scrap','Unlock','Cancel Shipment','Cancel Transfer'])],
'Batch Transfers':['Confirm','Check Availability','Validate','Create Backorder','No Backorder',('Goods','sys_13_2_shopping_bag',['Put In Pack','Add to Wave','Allocation','Assign All']),'Print Labels','Route in Google Maps','Transfers','Schedule Activity',('Undo or Stop','sys_16_2_error',['Unreserve','Cancel / Detach'])],
'Invoices':['Confirm','Pay','Send','Credit Note',('MyInvois','sys_15_6_cloud',['Send To MyInvois','Update MyInvois Status','Request Cancel']),('Match','sys_connect_symbol',['Add','Purchase Matching','Add to Purchase Order','Unmatch']),('More Actions','sys_1_5_create_new',['Generate a Payment Link','Send Reminder','Debit Note','Reverse Entry','Create Landed Costs','Update Taxes and Accounts','Switch into invoice/credit note','Review']),ACT,('Undo or Stop','sys_16_2_error',['Reset to Draft','Cancel'])],
'Orders':['Confirm','Send','Create Invoice','Down Payment',('Discount & Shipping','sys_coupon_finance',['Apply Discount','Add Shipping','Remove Shipping']),('Other Ways to Send','sys_letter_office',['Share for Signature','Send Pro-Forma Invoice','Mark as Sent']),ACT,('Undo or Stop','sys_16_2_error',['Set to Quotation','Cancel'])],
'Purchase Orders':['Confirm Order','Approve Order','Create Bill','Send RFQ','Send PO',('Vendor','sys_2_5_handshake',['Print RFQ','Acknowledge','Send Reminder']),('More Actions','sys_1_5_create_new',['Duplicate','Lock','Unlock']),ACT,('Undo or Stop','sys_16_2_error',['Set to Draft','Cancel'])],
'Manufacturing Orders':['Confirm','Check availability','Produce All','Produce',('Plan & Change','sys_4_1_calendar',['Plan','Unplan','Change Quantity','Update BoM','Duplicate']),'Print Labels','Cancel'],
'Reordering Rules':['Order','Order To Max',('Rule','sys_gear1_office',['Automate','Snooze','Undo Manual Quantity','Refresh Replenishment']),'Replenishment Information','Forecast Report','Archive','Unarchive'],
'Leads':['Won','Lost','Restore','New Quotation','New Quotation…',('Activities','sys_4_1_calendar',['Schedule Activity','Apply Activity Plan']),('Pipeline Stage','sys_roadmap_symbol',['New','Qualified','Proposition'])],
'Contacts':['Statement of Account','Validate',ACT,'Archive','Unarchive']}
ORDER.update({
'POS Orders':['Validate Order','Register Payment','Invoice','Deliver & Post Inventory','Send Receipt','Refund','Cancel Order'],'Warehouses':['Routes','Locations','Archive','Unarchive'],'Locations':['Products','Putaway Rules','Archive','Unarchive'],
'Stock':['Count','Apply','Apply All',('Set Quantity','sys_18_5_warehouse',['Set to Quantity On Hand','Set to 0','Clear']),'Relocate','Request a Count'],'Packages':['Transfers','Refresh Contents','Unpack'],'Landed Costs':['Compute','Validate','Cancel'],
'Products':['Compute Cost from Bill','Routes Report','Archive','Unarchive'],'Product Variants':['Replenish','Archive','Unarchive'],'Attribute Values':['Update extra prices','Archive','Unarchive'],'Repair Orders':['Confirm Repair','Start Repair','End Repair','Create Quotation','Create Invoice','Set to Draft','Cancel Repair'],
'Contracts':['Renew','Mark as Done','Reactivate','Close'],'Payments':['Confirm','Send Receipt','Mark as Sent','Unmark as Sent','Reset to Draft','Reject','Cancel'],'Accounting Reports':['Compute','Generate Entries','Make Closing Entry'],'Journals':['Transfer Money','Consolidate Invoices','Archive','Unarchive'],
'Bank Transactions':['Validate','Propose Again',('Book the Rest','sys_12_2_book',['Bank Charges','Interest','Write Off']),'Unreconcile','Delete Transaction'],'Expenses':['Submit','Approve','Post Journal Entries','Cap Reimbursement to Policy','Split','Reset','Refuse','Delete Expense'],
'Employees':[ACT,'Cancel Departure','Archive','Unarchive'],'Applicants':['Create Employee','Restore',('Activities','sys_4_1_calendar',['Meeting','Schedule Activity']),('Other Jobs','sys_8_3_briefcase',['Apply to Jobs','Add to Pool']),'Refuse'],'Tasks':['Create Task',ACT,'Archive','Unarchive']})
# these work on ticked rows: only in the lists, and there right after the button named
AFTER={'Invoices':[('Register Payments','Confirm')],'Purchase Orders':[('Merge','Create Bill')],'Batch Transfers':[('Merge','Validate')],'Contacts':[('Merge Contacts','Statement of Account')],'POS Orders':[('Create Invoices',None)],'Leads':[('Merge','Lost')]}   # their place in the bar above ticked rows


# ---------- reading ----------
def ask(c, a, p):
    for i in range(4):
        try: r = s.api_call(c, a, p); return r.get('data', r) if isinstance(r, dict) else r
        except Exception as e: err = e; time.sleep(.6 * (i + 1))
    raise err


def menu():
    out = {}
    def walk(l):
        for x in l or []:
            for w in x.get('workSheetInfo') or []:
                if w.get('type') == 0: out[w['workSheetName']] = w['workSheetId']
            walk(x.get('childSections'))
    walk(ask('HomeApp', 'GetApp', {'appId': APP, 'getSection': True})['sections']); return out


def buttons(w): return ask('Worksheet', 'GetWorksheetBtns', {'worksheetId': w, 'appId': APP}) or []
def views(w): return ask('Worksheet', 'GetWorksheetInfo', {'worksheetId': w, 'getTemplate': False, 'getViews': True, 'appId': APP})['views']
def places(b, k): return json.loads((b.get('advancedSetting') or {}).get(k) or '[]')
def on_record(b): return b.get('isAllView') or places(b, 'detailviews')
def dead(b): return b['name'].startswith('ZZ obsolete') or not (on_record(b) or places(b, 'listviews'))
def wanted(ws, b): return None if b['name'].startswith('ZZ obsolete') else ONLY.get((ws, b['name'])) or LOOK.get(b['name'])


def layout(ws, B):
    """(record page, bar above ticked rows) as HAP keeps them in a view, and the names that have no place yet"""
    live, every = {}, {}                         # two buttons may carry one name, each for its own records (Transfers > Put In Pack): they stand side by side
    for b in B:
        if not b['name'].startswith('ZZ obsolete') and on_record(b): live.setdefault(b['name'], []).append(b['btnId'])
        if not dead(b): every.setdefault(b['name'], []).append(b['btnId'])
    rank = [GO, OK, TOOL, PLAN, CARE, STOP]; plan = ORDER.get(ws) or sorted(live, key=lambda n: rank.index((ONLY.get((ws, n)) or LOOK.get(n) or (TOOL,))[0]))
    L, used, n = [], set(), 0
    for x in plan:
        if isinstance(x, str):
            if x in live: L += [{'type': 'btn', 'id': i} for i in live[x]]; used.add(x)
            continue
        ids = [i for y in x[2] for i in live.get(y, [])]; used |= set(x[2])
        if ids: n += 1; L.append({'type': 'group', 'id': str(uuid.uuid5(uuid.NAMESPACE_URL, ws + x[0])), 'sort': n, 'name': x[0], 'btns': ids, 'icon': x[1], 'iconUrl': f'https://www.nocoly.com/file/mdpub/customIcon/{x[1]}.svg', 'iconColor': '#757575'})
    bar = copy.deepcopy(L)
    for name, after in AFTER.get(ws, []):
        for b in every.get(name, []): bar.insert(0 if after is None else 1 + next((i for i, x in enumerate(bar) if x['id'] in every.get(after, [])), -1), {'type': 'btn', 'id': b})
    return json.dumps(L, ensure_ascii=False), json.dumps(bar, ensure_ascii=False), [x for x in live if x not in used]


# ---------- saving ----------
def backup(name, what):
    os.makedirs(BACKUPS, exist_ok=True); json.dump(what, open(os.path.join(BACKUPS, f'{name}.{datetime.datetime.now():%Y%m%d%H%M%S}.json'), 'w', encoding='utf-8'), ensure_ascii=False)


def ids(v):                                   # a relation in a condition is read back as text {"id","name"}; HAP wants the id, or the condition is emptied
    if isinstance(v, str) and v.startswith('{'):
        j = json.loads(v); return j.get('id') or j.get('sid') or v
    return v


def cond(f):
    f = copy.deepcopy(f); f['groupFilters'] = [cond(x) for x in f.get('groupFilters') or []]; f['values'] = [ids(v) for v in f.get('values') or []]; return f


def save_look(w, b, colour, icon):            # HAP has no partial save for a button: everything its own page sends goes back as it was read
    p = {k: b.get(k) for k in ('btnId', 'name', 'isAllView', 'relationControl', 'writeType', 'writeObject', 'clickType', 'showType', 'enableConfirm', 'verifyPwd', 'workflowType', 'isBatch')}
    p.update(worksheetId=w, appId=APP, filters=[cond(f) for f in b.get('filters') or []], confirmMsg=b.get('confirmMsg') or '', sureName=b.get('sureName') or '', cancelName=b.get('cancelName') or '', workflowId=b.get('workflowId') or '',
             desc=(b.get('desc') or '').strip(), writeControls=b.get('writeControls') or [], addRelationControlId=b.get('addRelationControl') or '', advancedSetting=b.get('advancedSetting') or {}, displayViews=b.get('displayViews') or [], color=colour, icon=icon)
    backup('button-' + b['btnId'], b); ask('Worksheet', 'SaveWorksheetBtn', p); a = next(x for x in buttons(w) if x['btnId'] == b['btnId'])
    moved = [k for k in set(a) | set(b) if k not in ('color', 'icon', 'iconUrl', 'updateTime', 'updateAccountId') and (a.get(k) or '') != (b.get(k) or '')]
    if moved or (a['color'], a['icon']) != (colour, icon): sys.exit(f"{b['name']}: not as wanted after saving, or something else moved: {moved}. The button as it was is in the backups.")


def do_look(ws, w, dry):
    n = []
    for b in buttons(w):
        t = wanted(ws, b)
        if t is None:
            if not b['name'].startswith('ZZ obsolete'): print(f'  {ws}: "{b["name"]}" has no look yet: add it to LOOK')
        elif (b.get('color'), b.get('icon')) != t:
            n.append(b['name'])
            if not dry: save_look(w, b, *t)
    return n


def do_order(ws, w, dry):
    B = buttons(w)
    live = {b['name'] for b in B if not dead(b)}
    if len(live) < 2 or live <= {'Archive', 'Unarchive'}: return []      # nothing to put in order
    page, bar, left = layout(ws, B); V = views(w); n = []
    if left: print(f'  {ws}: no place in ORDER yet, so they stand last: {", ".join(left)}')
    for v in V:
        have = v.get('advancedSetting') or {}; ch = {k: x for k, x in (('detailgroup', page), ('listgroup', bar)) if have.get(k) != x}
        if not ch: continue
        n.append(v['name'])
        if not dry: ask('Worksheet', 'SaveWorksheetView', {'appId': APP, 'worksheetId': w, 'viewId': v['viewId'], 'editAttrs': ['advancedSetting'], 'editAdKeys': list(ch), 'advancedSetting': ch})
    if n and not dry:
        backup('views-' + w, V); now = {v['viewId']: v for v in views(w)}
        for v in V:
            a, b = dict(now[v['viewId']].get('advancedSetting') or {}), dict(v.get('advancedSetting') or {}); got = (a.pop('detailgroup', None), a.pop('listgroup', None)); b.pop('detailgroup', None); b.pop('listgroup', None)
            if got != (page, bar) or a != b: sys.exit(f'{ws} > {v["name"]}: not stored, or something else moved. The views as they were are in the backups.')
    return n


def roles(pick):
    R = [r for r in ask('AppManagement', 'GetRolesWithUsers', {'appId': APP}) if r['name'] not in ('Administrator', 'Operator', 'Developer', 'Charger')]
    with cf.ThreadPoolExecutor(5) as ex: got = ex.map(lambda r: ask('AppManagement', 'GetRoleDetail', {'appId': APP, 'roleId': r['roleId']}), R); full = {r['name']: {x['sheetId']: x for x in d.get('sheets') or []} for r, d in zip(R, got)}
    for ws, w in pick:
        for b in buttons(w):
            if dead(b): continue
            may = [n for n, sh in full.items() if w in sh and any(v['canRead'] for v in sh[w]['views']) and b['btnId'] not in {x if isinstance(x, str) else x.get('buttonId') for x in sh[w].get('unableCustomButtons') or []}]
            print(f"{ws} > {b['name']}: {', '.join(may) or 'administrators only'}")



def callers(text, M):
    """a deleted button takes its workflow with it, and every workflow that runs that one fails from then on: who would that be?"""
    ws, _, name = text.partition('>'); ws, name = ws.strip(), name.strip()
    if ws not in M: sys.exit(f'No such worksheet: {ws}. Write it as "Worksheet > Button".')
    mine = [b for b in buttons(M[ws]) if name in (b['name'], b['btnId'])]
    if not mine: sys.exit(f'No button {name!r} on {ws}. There are: ' + ', '.join(b['name'] for b in buttons(M[ws])))
    flow = {}
    for b in mine:
        r = s.workflow_call('process/getProcessByTriggerId', {'appId': M[ws], 'triggerId': b['btnId']}, method='GET'); r = r.get('data', r) if isinstance(r, dict) else r
        for x in r or []: flow[x['id']] = b
    r = get_process_list(s, APP, page_size=5000); L = r if isinstance(r, list) else r['data']
    def steps(x):
        for k in range(5):
            try: q = s.workflow_call('flowNode/get', {'processId': x['id'], 'count': 1000}, method='GET'); return x, (q.get('data', q).get('flowNodeMap') or {}).values()
            except Exception as e: err = e; time.sleep(.5 * (k + 1))
        sys.exit(f"{x['name']}: not read ({err}), so nothing can be said")
    with cf.ThreadPoolExecutor(10) as ex: got = list(ex.map(steps, L)) if flow else []
    V = views(M[ws])
    for b in mine:
        print(f"{ws} > {b['name']} {b['btnId']}: " + ('hidden everywhere' if dead(b) else 'shown'))
        named = [v['name'] for v in V if b['btnId'] in json.dumps(v)]; print('   named in the settings of these views:', ', '.join(named) or 'none')
        f = [i for i, x in flow.items() if x is b]
        if not f: print('   carries no workflow')
        for i in f:
            who = [x['name'] + ('' if x.get('enabled') else ' (off)') for x, n in got if any(q.get('subProcessId') == i for q in n)]
            print(f'   workflow {i}: ' + (f'DO NOT DELETE THE BUTTON, {len(who)} workflows run it: ' + ', '.join(who) if who else f'nobody else runs it ({len(L)} workflows read)'))


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else ''; M = menu()
    if what == 'callers' and len(sys.argv) > 2: callers(sys.argv[2], M); sys.exit()
    names = sys.argv[2].split('|') if len(sys.argv) > 2 else sorted(M)
    if what not in ('check', 'look', 'order', 'roles') or [n for n in names if n not in M]: sys.exit(__doc__ if what not in ('check', 'look', 'order', 'roles') else f'No such worksheet: {[n for n in names if n not in M]}')
    pick = [(n, M[n]) for n in names]
    if what == 'roles': roles(pick); sys.exit()
    dry = what == 'check'
    def one(x): return x[0], do_look(*x, dry) if what in ('check', 'look') else [], do_order(*x, dry) if what in ('check', 'order') else []
    with cf.ThreadPoolExecutor(4) as ex: got = list(ex.map(one, pick))
    for ws, a, b in got:
        if a: print(f"{ws}: {'another look' if dry else 'look set'}: {', '.join(a)}")
        if b: print(f"{ws}: {'another order' if dry else 'order set'} in {len(b)} views")
    print(len(pick), 'worksheets,', sum(len(a) for _, a, _ in got), 'buttons and', sum(len(b) for _, _, b in got), 'views', 'not as the rules say' if dry else 'changed')
