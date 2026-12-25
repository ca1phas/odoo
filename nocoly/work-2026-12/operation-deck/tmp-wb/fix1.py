import os
B='/tmp/claude-0/s/904649822862/scratchpad/deck/wb/src/modules/'
def sub(p, pairs):
    s=open(B+p,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+p,'w',encoding='utf-8').write(s); print(p,len(pairs),'replaced')
sub('manufacturing.js',[
 ("primary: ['Confirm', 'Produce All', 'Produce', 'Check availability', 'Change Quantity', 'Cancel'], more: ['Print Labels']","primary: ['Confirm', 'Produce All', 'Produce', 'Check availability'], more: ['Change Quantity', 'Print Labels']"),
 ("highlights: [{ f: 'Quantity Producing|Quantity' }, { f: 'Quantity To Produce', showLabel: false, before: '/ ' }, { f: 'Unit', showLabel: false, after: ' To Produce', small: true }]","highlights: [{ f: 'Quantity Producing|Produced' }, { f: 'Quantity To Produce|To Produce', before: '/ ' }, { f: 'Unit' }]"),
 ("{ f: 'Manufacturing Order', optional: 'show', width: 150 }, { f: 'Product', optional: 'show' }, { f: 'Quantity', optional: 'show', width: 90 }","{ f: 'Manufacturing Order', optional: 'show', width: 160 }, { f: 'Product', optional: 'show' }, { f: 'Quantity', optional: 'show', width: 90 }"),
 ("['Expected Duration|Expected Duration (min)', 'Real Duration|Real Duration (min)']],\n    tabs: [{ label: 'Time Tracking'","['Expected Duration|Expected (min)', 'Real Duration|Real (min)']],\n    tabs: [{ label: 'Time Tracking'"),
 ("badge: { 'BoM Type': { Kit: 'info', 'Manufacture this product': 'muted' } }, measures: ['Quantity', 'Cost by the Bill']","measures: ['Quantity', 'Cost by the Bill']"),
 ("{ f: 'BoM Type', widget: 'text' }, { f: 'Product Variant', optional: 'show' }, { f: 'Quantity', optional: 'show' }","{ f: 'BoM Type', widget: 'text', width: 190 }, { f: 'Product Variant', optional: 'hide' }, { f: 'Quantity', optional: 'show' }"),
 ("{ f: 'BoM Type', if: [['BoM Type', '=', 'Kit']] }] },","{ f: 'BoM Type', badge: { Kit: 'info' }, if: [['BoM Type', '=', 'Kit']] }] },"),
])
sub('dash/manufacturing.js',[(".dk-dot{flex:none;width:14px;height:14px;padding:0;border:0;border-radius:50%;background:var(--g400);cursor:pointer}.dk-dot.success{background:var(--success)}.dk-dot.danger{background:var(--danger)}",".dk-dash .dk-bcard .dk-dot{flex:none;width:14px;height:14px;padding:0;border:0;border-radius:50%;background:var(--g400);cursor:pointer}.dk-dash .dk-bcard .dk-dot.success{background:var(--success)}.dk-dash .dk-bcard .dk-dot.danger{background:var(--danger)}")])
sub('maintenance.js',[
 ("buttons: { primary: ['Reopen Request', 'Cancel'] }","buttons: { primary: ['Reopen Request'] }"),
 ("list: { columns: ['Subjects', 'Request Date',","list: { columns: [{ f: 'Subjects', width: 250 }, { f: 'Request Date', width: 112 },"),
 ("{ f: 'Maintenance Type', optional: 'show' }, { f: 'Scheduled Date', widget: 'remaining'","{ f: 'Maintenance Type|Type', optional: 'show', width: 110 }, { f: 'Scheduled Date', widget: 'remaining'"),
])
sub('repairs.js',[
 ("'Create Quotation', 'Create Invoice', 'Cancel Repair', 'Set to Draft'] }","'Create Quotation', 'Create Invoice'] }"),
 ("{ f: 'Scheduled Date', widget: 'remaining', optional: 'show', if: undone }, { f: 'Product to Repair', optional: 'show' }","{ f: 'Scheduled Date', widget: 'date', optional: 'show', width: 128 }, { f: 'Product to Repair', optional: 'show' }"),
 ("pivot: { rows: ['Creation Time:month|Created on'], cols: ['Product to Repair|Product'], measures: ['#'] }","pivot: { rows: ['Product to Repair|Product'], cols: ['Creation Time:month|Created on'], measures: ['#'] }"),
])
sub('fleet.js',[
 ("avatar: 'Fleet Manager', lines: ['License Plate', { f: 'Driver', icon: 'user' }","avatar: 'Fleet Manager', lines: [{ f: 'Driver', icon: 'user' }"),
 ("{ f: 'Cost this Year', optional: 'hide' }, { f: 'State', optional: 'show' }]","{ f: 'Cost this Year', optional: 'hide' }, { f: 'State', widget: 'tag', optional: 'show' }]"),
 ("buttons: { primary: ['Renew', 'Close', 'Mark as Done', 'Reactivate'] }","buttons: { primary: ['Renew'] }"),
 ("list: { columns: ['Name', 'Contract Start Date|Start Date', {","list: { columns: ['Name', { f: 'Contract Start Date|Start Date', width: 116 }, {"),
 ("{ f: 'Recurring Cost Frequency|Frequency', optional: 'show' }, { f: 'Cost per Month', optional: 'hide' }, 'Status']","{ f: 'Recurring Cost Frequency|Frequency', optional: 'show', width: 104 }, { f: 'Cost per Month', optional: 'hide' }, { f: 'Status', width: 104 }]"),
])
