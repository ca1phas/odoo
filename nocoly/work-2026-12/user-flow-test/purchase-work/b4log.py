from fixlib import *
log_fix('purchase','PURCHASE-B4','done',
'Opening a line of a request or order now shows The Same Product on Other Orders: every other offer for that product, the cheapest first, in ringgit. A buyer no longer needs the hidden worksheet to compare prices.',
'打开询价单或采购订单的一行，现在会显示 The Same Product on Other Orders：该产品在其他单据上的所有报价，最便宜的在前，并折算成令吉。采购员不再需要隐藏的工作表来比价。',
objects=['field Order Lines 6b1fa8d9a62994a5e39a2c83 on Purchase Orders (two columns added, description)','field The Same Product on Other Orders 6b2bad7dee32e0febcf2c06e on Purchase Order Lines (leaves out the own order instead of the own line, description)'],
undo='fixes/backup, fields of Purchase Orders 25 Dec 15:0x and of Purchase Order Lines 25 Dec 15:08',
test='P00400 for TEST UAT PURCHASE Delta: opened the chair line, added a desk line and opened it, a line not saved yet, a line without a product, a section',
seen='56 other offers for the chair and 14 for the desk, cheapest first, one in USD shown as 190.97; totals of P00400 stayed right (370.00 and 397.50); no failed runs',
left='The list stays empty while a new order has never been saved (HAP does not ask the server then). It works per line; the view with all products side by side (Compare Prices) is still on the hidden worksheet Purchase Order Lines.',
records=['P00400'])
