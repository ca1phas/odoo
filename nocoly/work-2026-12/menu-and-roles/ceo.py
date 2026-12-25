"""The role CEO: sees the whole company, changes nothing, approves purchase orders, expenses and the time off sent to this person."""
NAME='CEO'; DESC='Sees the whole company: every module, dashboard and page. Changes nothing, but approves purchase orders, expenses and the time off sent to them. Private employee data stays with HR.'
SHUT={'Employee Versions','Number Sequences','Number Tickets','Personal Stages','Operation Deck'}     # wages and contracts; numbering; other people's private stages; the deck is set by page
def lists(W): return [i for i,v in W.items() if v['name'] not in SHUT and not v['name'].startswith(('TEST','ZZ'))]
RIGHT={'Activities':[3,3,1,0],'Accounting Reports':[3,3,3,0]}      # own activities; a report is made by adding it, as for Accounting Read-only
OPEN={('Transfers','Moves'),('Transfers','Returns'),('Batch Transfers','Transfers'),('Packages','Transfers'),('Lots & Serial Numbers','Location'),('Warehouses','Routes'),('Warehouses','Locations'),('Locations','Putaway Rules'),('Locations','Products'),('Storage Categories','Locations'),('Stock Moves','Detailed Operations'),('Stock References','Stock Moves'),('Bills of Materials','Overview'),('Accounting Reports','Compute'),
      ('Activities','Reschedule'),('Activities','Mark Done'),('Activities','Cancel'),
      ('Purchase Orders','Approve Order'),('Expenses','Approve'),('Expenses','Refuse'),('Time Off','Approve'),('Time Off','Validate'),('Time Off','Refuse'),('Allocations','Approve'),('Allocations','Validate'),('Allocations','Refuse')}
NOPAGE={'Settings','MyInvois Setup'}
