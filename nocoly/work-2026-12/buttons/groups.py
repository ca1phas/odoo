"""Button menus for the crowded record pages.   groups.py show | layout <worksheet> | apply [<worksheet>…] | back
Order on the page: the next step first, helpers in menus, what stops or takes back last. A menu shows only what fits the record."""
import sys,json,uuid; sys.path.insert(0,'/tmp/claude-0/s/904649822862/scratchpad/buttons')
D='/tmp/claude-0/s/904649822862/scratchpad/buttons/'; ACT=('Activities','sys_4_1_calendar',['Schedule Activity','Launch Plan'])
G={
'Transfers':['Mark as To Do','Check Availability','Validate','Create Backorder','No Backorder','Sign','Create Return','Create Repair',('Goods','sys_13_2_shopping_bag',['Add a Product','Put In Pack','Split','Allocation','Assign All','Add to Batch']),('This Return','sys_reply_office',['Return All','Clear','Return for Exchange']),'Print Labels',('Show','sys_bullet-list_office',['Moves','Returns','Batch']),('Undo or Stop','sys_16_2_error',['Unreserve','Scrap','Cancel Transfer'])],
'Batch Transfers':['Confirm','Check Availability','Validate','Create Backorder','No Backorder',('Goods','sys_13_2_shopping_bag',['Put In Pack','Add to Wave','Allocation','Assign All']),'Print Labels','Transfers',('Undo or Stop','sys_16_2_error',['Unreserve','Cancel / Detach'])],
'Invoices':['Confirm','Pay','Send','Credit Note',('MyInvois','sys_15_6_cloud',['Send To MyInvois','Update MyInvois Status','Request Cancel']),('Match','sys_connect_symbol',['Add','Purchase Matching','Add to Purchase Order','Unmatch']),('More Actions','sys_1_5_create_new',['Generate a Payment Link','Send Reminder','Debit Note','Reverse Entry','Create Landed Costs','Update Taxes and Accounts','Switch into invoice/credit note','Review']),ACT,('Undo or Stop','sys_16_2_error',['Reset to Draft','Cancel'])],
'Orders':['Confirm','Send','Create Invoice','Down Payment',('Discount & Shipping','sys_coupon_finance',['Apply Discount','Add Shipping','Remove Shipping']),('Other Ways to Send','sys_letter_office',['Share for Signature','Send Pro-Forma Invoice','Mark as Sent']),ACT,('Undo or Stop','sys_16_2_error',['Set to Quotation','Cancel'])],
'Purchase Orders':['Confirm Order','Approve Order','Create Bill','Send RFQ','Send PO',('Vendor','sys_2_5_handshake',['Print RFQ','Acknowledge','Send Reminder']),('More Actions','sys_1_5_create_new',['Duplicate','Lock','Unlock']),ACT,('Undo or Stop','sys_16_2_error',['Set to Draft','Cancel'])],
'Manufacturing Orders':['Confirm','Check availability','Produce All','Produce',('Plan & Change','sys_4_1_calendar',['Plan','Unplan','Change Quantity','Update BoM','Duplicate']),'Print Labels','Cancel'],
'Reordering Rules':['Order','Order To Max',('Rule','sys_gear1_office',['Automate','Snooze','Undo Manual Quantity','Refresh Replenishment']),'Archive','Unarchive'],
'Leads':['Won','Lost','Restore','New Quotation','New Quotation…',('Activities','sys_4_1_calendar',['Schedule Activity','Apply Activity Plan']),('Pipeline Stage','sys_roadmap_symbol',['New','Qualified','Proposition'])],
'Contacts':['Statement of Account','Validate',ACT,'Archive','Unarchive']}
G.update({
'POS Orders':['Validate Order','Register Payment','Invoice','Deliver & Post Inventory','Send Receipt','Refund','Cancel Order'],'Warehouses':['Routes','Locations','Archive','Unarchive'],'Locations':['Products','Putaway Rules','Archive','Unarchive'],
'Stock':['Count','Apply','Apply All',('Set Quantity','sys_18_5_warehouse',['Set to Quantity On Hand','Set to 0','Clear']),'Relocate','Request a Count'],'Packages':['Transfers','Refresh Contents','Unpack'],'Landed Costs':['Compute','Validate','Cancel'],
'Products':['Compute Cost from Bill','Archive','Unarchive'],'Product Variants':['Replenish','Archive','Unarchive'],'Attribute Values':['Update extra prices','Archive','Unarchive'],'Repair Orders':['Confirm Repair','Start Repair','End Repair','Create Quotation','Create Invoice','Set to Draft','Cancel Repair'],
'Contracts':['Renew','Mark as Done','Reactivate','Close'],'Payments':['Confirm','Send Receipt','Mark as Sent','Unmark as Sent','Reset to Draft','Reject','Cancel'],'Accounting Reports':['Compute','Generate Entries','Make Closing Entry'],'Journals':['Transfer Money','Consolidate Invoices','Archive','Unarchive'],
'Bank Transactions':['Validate','Propose Again',('Book the Rest','sys_12_2_book',['Bank Charges','Interest','Write Off']),'Unreconcile','Delete Transaction'],'Expenses':['Submit','Approve','Post Journal Entries','Cap Reimbursement to Policy','Split','Reset','Refuse','Delete Expense'],
'Employees':[ACT,'Cancel Departure','Archive','Unarchive'],'Applicants':['Create Employee','Restore',('Activities','sys_4_1_calendar',['Meeting','Schedule Activity']),('Other Jobs','sys_8_3_briefcase',['Apply to Jobs','Add to Pool']),'Refuse'],'Tasks':['Create Task',ACT,'Archive','Unarchive']})
CROWDED=list(G)[:9]
def auto(ws):   # every other worksheet: next step, finish, helpers, plan, careful, stop
    import look; R={look.GO:0,look.OK:1,look.TOOL:2,look.PLAN:3,look.CARE:4,look.STOP:5}; n=[]
    for b in json.load(open(D+'buttons_after.json')):
        if b['ws']==ws and not b['name'].startswith('ZZ') and (b.get('isAllView') or json.loads((b.get('advancedSetting') or {}).get('detailviews') or '[]')) and b['name'] not in n: n.append(b['name'])
    return sorted(n,key=lambda x:R[look.of(ws,x)[0]])
for _w in ('Sessions','POS Configs','Stock Moves','Stock Move Lines','Storage Categories','Scrap','Work Orders','Bills of Materials','Work Centers','Maintenance Requests','Vehicles','MyInvois Documents','Journal Items','Time Off','Allocations','Projects','Activities'): G[_w]=auto(_w)
LISTONLY={'Invoices':['Register Payments'],'Purchase Orders':['Merge'],'Batch Transfers':['Merge'],'Contacts':['Merge Contacts'],'POS Orders':['Create Invoices']}      # work on ticked rows: they need no place on one record
AFTER={'Invoices':[('Register Payments','Confirm')],'Purchase Orders':[('Merge','Create Bill')],'Batch Transfers':[('Merge','Validate')],'Contacts':[('Merge Contacts','Statement of Account')],'POS Orders':[('Create Invoices',None)],'Leads':[('Merge','Lost')]}   # their place in the bar above ticked rows
def listlayout(ws):
    B={b['name']:b['btnId'] for b in json.load(open(D+'buttons_after.json')) if b['ws']==ws and not b['name'].startswith('ZZ')}; L=layout(ws)
    for n,after in AFTER.get(ws,[]): L.insert(0 if after is None else 1+next(i for i,x in enumerate(L) if x['id']==B[after]),{'type':'btn','id':B[n]})
    return L
def layout(ws):
    B=[b for b in json.load(open(D+'buttons_after.json')) if b['ws']==ws and not b['name'].startswith('ZZ')]; by={}
    for b in B:
        if not b.get('isAllView') and not json.loads((b.get('advancedSetting') or {}).get('detailviews') or '[]'): continue   # offered nowhere on a record
        by.setdefault(b['name'],b['btnId'])
    used=[]; out=[]; n=0
    for x in G[ws]:
        if isinstance(x,str): out.append({'type':'btn','id':by[x]}); used.append(x)
        else:
            n+=1; out.append({'type':'group','id':str(uuid.uuid5(uuid.NAMESPACE_URL,ws+x[0])),'sort':n,'name':x[0],'btns':[by[y] for y in x[2]],'icon':x[1],'iconUrl':f'https://www.nocoly.com/file/mdpub/customIcon/{x[1]}.svg','iconColor':'#757575'}); used+=x[2]
    left=[k for k in by if k not in used and k not in LISTONLY.get(ws,[])]; assert not left,(ws,'without a place',left); assert len(used)==len(set(used)),(ws,'twice'); return out
if __name__=='__main__':
    V=json.load(open(D+'views.json')); C=json.load(open(D+'cond.json'))
    for w in G: l=layout(w); print(w,'|',len(V[w]),'views |',' · '.join(x if isinstance(x,str) else f'[{x[0]} ▾ {len(x[2])}]' for x in G[w]))
