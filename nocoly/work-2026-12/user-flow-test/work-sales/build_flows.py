#!/usr/bin/env python3
"""Writes flows/sales.json (stage 1). Steps are (do, where, expect, type)."""
import json, re, os
UAT='/tmp/claude-0/s/904649822862/scratchpad/uat'
N,R,A,X='normal','refusal','automation','cross-module'
F=[]
def flow(id,name,who,goal,kind,start,steps,covers,basis):
    F.append({'id':id,'name':name,'who':who,'goal':goal,'kind':kind,'start':start,
              'steps':[{'no':i+1,'do':d,'where':w,'expect':e,'type':t} for i,(d,w,e,t) in enumerate(steps)],'covers':covers,'basis':basis})

flow('SALES-01','Get ready to sell: customers, goods, services, stock and journals','Sales manager, with the warehouse and the accountant',
 'Everything the sales flows need exists under our own names, so that no other record is touched.','setup',
 ['Taxes 10% G (goods) and 8% S (services), payment term 30 Days, Shah Alam Warehouse, unit Units and packaging Pack of 6, account 440400 Customers Deposits as the down payment account of the company'],
 [
 ('Make the customer TEST UAT SALES Buyer: a company in Shah Alam, Selangor, ZIP 40000, Malaysia, Customer Payment Terms 30 Days, no email. Under Contacts add TEST UAT SALES Buyer accounts (Address Type Invoice) and TEST UAT SALES Buyer store (Address Type Delivery, ZIP 40150)','Contacts > New','All three are saved and the two addresses stand under the company. None has an email, so nothing can be sent to them',N),
 ('Make the customers TEST UAT SALES Dealer (Johor Bahru, Johor, ZIP 80000) and TEST UAT SALES Overseas (Singapore), without an email','Contacts > New','Both are saved with their country',N),
 ('Make the category TEST UAT SALES Furniture and in it the goods TEST UAT SALES Desk (500.00, cost 300.00, 10% G, Ordered quantities, 20 kg, Delivery Time 3 days, Sales Description "Oak top, 160 x 80 cm") and TEST UAT SALES Chair (120.00, cost 70.00, 10% G, Delivered quantities, 5 kg, Packagings Pack of 6, no Sales Description)','Products > Product Categories > New; Products > Products > New','Both products are saved in Units and each has one variant by itself; On Hand is 0.00',X),
 ('Make the services TEST UAT SALES Assembly (80.00, 8% S, Ordered quantities), TEST UAT SALES Site visit (150.00, 8% S, Delivered quantities) and TEST UAT SALES Delivery charge (0.00, 8% S)','Products > Products > New','All three are saved with one variant each and no stock tracking',X),
 ('Put 40 desks and 6 chairs on the shelf: a new stock line for each at WH/Stock, Count, then Apply','Inventory > Stock & Tracking > Stock','On Hand reads 40.00 for the desk and 6.00 for the chair, on the stock lines and on the products',X),
 ('Make the journals TEST UAT SALES Invoices (Sales, prefix TUSI, Sequence 99, Default Account 510000 Trade Income) and TEST UAT SALES Bank (Bank, prefix TUSB, Sequence 99)','Invoicing > Journals > New','Both are saved. The bank journal gets a Manual Payment line for money in and one for money out by itself. The company\'s own Sales journal stays the default, because its Sequence is lower',X),
 ],
 ['Contacts, Products, Product Categories, Stock, Journals (set-up records of ours)'],
 'GUIDE.md rule 2; sheets/master.md, sheets/finance.md (Journals: a new bank, cash or card journal gets its Manual lines)')

flow('SALES-02','Price lists: who pays what, from how many, and until when','Sales manager, then a salesperson',
 'A price list gives each customer the right price by category, quantity and date, and a wrong rule is refused.','setup',
 ['Customer TEST UAT SALES Dealer, TEST UAT SALES Desk and Chair (made in SALES-01)'],
 [
 ('Make TEST UAT SALES Dealer prices in ringgit with three rules: category TEST UAT SALES Furniture, Discount 5; TEST UAT SALES Chair, Min. Quantity 10, Fixed Price 100.00; TEST UAT SALES Desk, Fixed Price 450.00 from 2026-12-20 00:00 to 2026-12-31 23:59','Products > Pricelists > New','Saved with Status OK and three rules. Applied On names the category, the chair and the desk. A rule shows only the fields of its Apply, and a chosen category closes Product and Variant (and the other way round)',N),
 ('Try wrong rules, one at a time: a Fixed Price without a price; a Surcharge without Based on; Discount 120; an End Date before the Start Date; Min. Margin 20 above Max. Margin 10; Round off to -5','Pricelist TEST UAT SALES Dealer prices > Rules','None is saved. The dates say "The end date should be after the start date.", the margins "The minimum margin should be lower than the maximum margin.", the rounding "The rounding method must be strictly positive."; the price and the base are asked for; a discount above 100 is not accepted',R),
 ('Make TEST UAT SALES VIP prices: all products, Discount 10 on Other Pricelist TEST UAT SALES Dealer prices; and for the chair a Surcharge of 30 based on Cost, Round off to 5.00, Extra Fee 1.50','Products > Pricelists > New','Saved with Status OK',N),
 ('Give TEST UAT SALES Dealer the Dealer prices, then start a quotation for that customer','Contacts > TEST UAT SALES Dealer > Sales & Purchase; Sales > Orders > New Quotation','The quotation takes Pricelist TEST UAT SALES Dealer prices by itself',A),
 ('Add 1 desk and 9 chairs and save','Quotation > Order Lines','Desk 450.00 with no discount (the dated rule goes before the category). Chair 120.00 with Discount 5.00, subtotal 1,026.00. Untaxed 1,476.00, Tax 147.60, Total 1,623.60',A),
 ('Raise the chairs to 10, then change that line to 2 x Pack of 6','Quotation > Order Lines','At 10 chairs the price is 100.00 with no discount: Untaxed 1,450.00, Tax 145.00, Total 1,595.00. Two packs are 12 chairs, so the same rule holds: 600.00 a pack, subtotal 1,200.00',A),
 ('Make a second quotation for the Dealer dated 2027-01-05 with 1 desk','Sales > Orders > New Quotation','The dated price is over: the desk is 500.00 with Discount 5.00, subtotal 475.00',A),
 ('Put the chairs back to 10 Units and change the Pricelist to TEST UAT SALES VIP prices','First quotation > Pricelist','Every line is priced again. Desk 450.00 with Discount 10.00 = 405.00. Chair (70.00 + 30% = 91.00, rounded to 90.00, plus 1.50) 91.50 x 10 = 915.00. Untaxed 1,320.00, Tax 132.00, Total 1,452.00',A),
 ('Make TEST UAT SALES Loop A that takes its prices from TEST UAT SALES Loop B, and then let Loop B take its prices from Loop A','Products > Pricelists','The loop is caught: both read Status Loop with the reason, and neither is offered as Pricelist on a quotation (Odoo refuses to save it)',R),
 ('Try to change the Currency of TEST UAT SALES VIP prices, archive the list, look for it on a new quotation, then unarchive it','Products > Pricelists > Archive, Unarchive','The Currency is closed because a quotation uses the list. Archived, it moves to the Archived view and is not offered on a new quotation; the quotation that has it keeps its prices. Unarchived, it is offered again',N),
 ],
 ['Pricelists','Price Rules','Archive (button, Pricelists)','Unarchive (button, Pricelists)','Orders: a pricelist for an order without one (automation)','Orders: re-price the lines when the pricelist changes (automation)','Order Lines: price from the pricelist (automation)','Pricelists: chain and loop check (automation)','Pricelists: check the chains after a rename (automation)','Price Rules: check the chains (automation)','Price Rules: a fixed price takes no other pricelist (automation)','Dates in order, Margins in order, Rounding not negative, A surcharge needs its base, A fixed price needs its price (rules)','The currency is fixed once a quotation uses the pricelist (rule)','Reason only for a pricelist in a loop (rule)','Fixed Price for a fixed price, Discount for a discount, Surcharge and its base for a surcharge, Rounding, fee and margins for a percentage (rules)','Other Pricelist for a discount, or a surcharge on another pricelist; Other Pricelist required for a surcharge on another pricelist (rules)','Category fixed once a product is chosen, Product fixed once a category is chosen (rules)'],
 'addons/product/models/product_pricelist.py:169 and :248 (order of the rules, dates, quantity in the product\'s unit); product_pricelist_item.py:11, :570 (price), :322, :355, :367 (loop, dates, margins); addons/sale/models/sale_order.py:444 (price list of the customer); sale_order_line.py:643, :796 (discount shown)')

flow('SALES-03','From quotation to paid order','Salesperson, warehouse clerk, accountant',
 'A customer asks for goods and a service, says yes, gets both, gets one invoice and pays it.','main',
 ['Customer TEST UAT SALES Buyer with its two addresses, 40 desks in stock, both journals (made in SALES-01)'],
 [
 ('Try to save a new quotation with a line but no Customer; then with a Customer and a product line without a Product; then with a line whose Unit was emptied','Sales > Orders > New Quotation','All three are refused: Customer, Product and Unit are asked for. No order is made',R),
 ('Choose TEST UAT SALES Buyer, Customer Reference TEST UAT SALES PO-1001, 2 x TEST UAT SALES Desk and 2 x TEST UAT SALES Assembly, and submit','Sales > Orders > New Quotation','A Quotation with its own number (S00…). Expiration is 30 days after today (2027-01-23 when made on 24 Dec), Payment Terms 30 Days, Tax Mode Tax Excluded, Salesperson the user. Untaxed 1,160.00, Tax 112.80 (100.00 + 12.80), Total 1,272.80',N),
 ('Wait and open the quotation again','Orders > the quotation','It took the addresses of the customer: Invoice Address TEST UAT SALES Buyer accounts, Delivery Address TEST UAT SALES Buyer store. Pricelist Default, Fiscal Position MY Domestic',A),
 ('Read the two lines','Quotation > Order Lines','The desk\'s Description is its Sales Description only, "Oak top, 160 x 80 cm". The assembly has none, so its Description stays empty. Both lines still say which product it is. This is right: the App Owner decided it on 25 Sep 2026 and had it put back on 22 Dec; it differs from Odoo, which writes the product\'s name. (The empty Description on S00659 is the same case: TEST QA Widget has no Sales Description.)',N),
 ('Open the printed quotation and close it','Quotation > printer icon > Quotation','Both products are named, the desk with its description under it. Customer, number, valid until, 10% and 8% tax apart, Total 1,272.80. Nothing is sent',N),
 ('Press Mark as Sent','Quotation','Status Quotation Sent; Tax Mode can no longer be changed; Confirm and Cancel are still offered, Mark as Sent is not',N),
 ('Press Confirm','Quotation','Status Sales Order, Quotation/Order Date is now, Expiration is gone from the form, Customer, Pricelist and date are closed. Invoice Status To Invoice, Delivery Status Not Delivered',N),
 ('Open Deliveries','Order > Deliveries','One delivery from WH/Stock, Ready, for TEST UAT SALES Buyer store, with 2 desks reserved and nothing for the service. It is planned 3 days after the order (the desk\'s Delivery Time)',X),
 ('Press Validate on the delivery','Inventory > Transfer > the delivery','Done. On Hand of the desk goes from 40 to 38. The desk line reads Quantity Delivered 2.00. The order reads Partially Delivered, because the service still has to be done (App Owner, 28 Sep 2026: services count)',X),
 ('Type Quantity Delivered 2 on the assembly line and save','Order > Order Lines','Delivery Status Fully Delivered',A),
 ('Press Create Invoice, One Invoice For: Each order','Order','One draft customer invoice for TEST UAT SALES Buyer accounts, delivered to TEST UAT SALES Buyer store, Customer Reference TEST UAT SALES PO-1001, Source Document the order\'s number, Payment Terms 30 Days, Journal Sales. Two lines that name their product; 1,160.00, 112.80, 1,272.80. The order reads Fully Invoiced and no longer offers Create Invoice',N),
 ('Set the draft\'s Journal to TEST UAT SALES Invoices and press Confirm','Invoicing > Invoices > the draft','Posted as TUSI/2026/00001, Invoice Date today, Due Date 2027-01-23 (30 days later), Amount Due 1,272.80. MyInvois State stays empty: no e-invoice goes out',X),
 ('Press Pay: Manual Payment of TEST UAT SALES Bank, 1,272.80, today','Invoice','Payment Status Paid, Amount Due 0.00, a posted payment of 1,272.80 is linked. The order is still Fully Invoiced and Fully Delivered',X),
 ('Look back at the customer and the product, and read the run history','Contacts > TEST UAT SALES Buyer; Products > TEST UAT SALES Desk; ./hist.py','The customer shows Sales Order Count 1 and Total Invoiced 1,272.80 (the field says tax included; Odoo shows it before tax, 1,160.00). The desk shows Sold 2. No run on our records failed or stopped',A),
 ],
 ['Orders','Order Lines','Confirm (button)','Mark as Sent (button)','Create Invoice (button)','Sales - A new order takes the addresses and the salesperson of its customer (automation)','Orders: fiscal position from the customer — new order with no position picked (automation)','Inventory - Sales Order creates Delivery (automation)','Orders: Delivery Status follows its lines (automation)','Orders: Delivery Status follows the order\'s own Status (automation)','Orders: Invoice Status follows the order\'s own Status (automation)','Orders: Invoice Status follows its lines (automation)','Printed tax lines follow the order lines (automation)','Sales - A confirmed or cancelled order counts its products again (automation)','A quotation needs a customer, a template does not (rule)','A product line needs a product (rule)','A confirmed or cancelled order is closed for editing (rule)','Tax Mode is fixed once the quotation is confirmed (rule)','Expiration is for an unconfirmed quotation, only show Invoicing Closed for Sales Orders (rule)','Hide Delivery Status when Quotation is not Sales Order (rule)','Deliveries of a confirmed order (rule)','A product line needs its unit (rule)','Inventory Sub - Sales line to Stock Move (automation)'],
 'addons/sale/models/sale_order.py:368 (validity), :402, :407 (addresses), :432 (terms), :1181, :1233 (confirm sets the date), :1431 (invoice); sale_order_line.py:406 (description in Odoo); nocoly/OWNER-DECISIONS.md (Description; services count) and the live remark on Order Lines > Description; nocoly/worksheets/21-order-to-invoice.md §12; no. 10: the invoice copies the promised Delivery Date where Odoo puts the day the goods went out (recorded)')

flow('SALES-04','Deliver in parts and invoice only what was delivered','Salesperson, warehouse clerk, accountant',
 'There is less in stock than was sold, so the goods go out twice and each invoice holds what really left.','main',
 ['6 chairs in stock (SALES-01); the chair and the site visit are invoiced on delivered quantities','From here on every order gets Journal TEST UAT SALES Invoices, so that no invoice of ours lands in the company\'s own journal'],
 [
 ('Quote 10 chairs and 3 site visits to TEST UAT SALES Buyer, with Journal TEST UAT SALES Invoices, and look at the chair line','Sales > Orders > New Quotation (Other Info > Journal)','Untaxed 1,650.00, Tax 156.00, Total 1,806.00. The chair line says Not Enough Stock, Available 6.00',A),
 ('Confirm','Quotation','Sales Order. Nothing was delivered yet, so Invoice Status is Nothing to Invoice and Create Invoice is not offered. The delivery asks for 10 chairs and has the 6 that are there reserved',R),
 ('Press Validate on the delivery; when it asks about the rest press Create Backorder','Inventory > Transfer','The delivery is Done with 6 chairs. A new delivery for 4 chairs waits, with Backorder Of the first one',X),
 ('Go back to the order','Order','Chair line: Quantity Delivered 6.00, Quantity To Invoice 6.00. Delivery Status Partially Delivered, Invoice Status To Invoice',A),
 ('Type Quantity Delivered 1 on the site visit and press Create Invoice','Order','A draft of 6 x 120.00 + 1 x 150.00: 870.00 + 84.00 = 954.00, in the Journal of the order. The order reads Nothing to Invoice again, because the rest is not delivered',N),
 ('New chairs come in: count the chair to 94. Then validate the backorder','Inventory > Stock; Transfer','The waiting delivery reserves its 4 chairs by itself and turns Ready. After Validate the line reads Quantity Delivered 10.00 and 90 chairs are left',X),
 ('Type Quantity Delivered 3 on the site visit and press Create Invoice','Order','Delivery Status Fully Delivered. A second draft of 4 x 120.00 + 2 x 150.00: 780.00 + 72.00 = 852.00. The two invoices make 1,806.00 and the order reads Fully Invoiced',N),
 ('Confirm both invoices. Pay 500.00 on the first one, then the rest','Invoicing > Invoices > Pay','After 500.00: Partially Paid, Amount Due 454.00. After 454.00: Paid',X),
 ('Sell 5 chairs; on the delivery set the quantity to 3, Validate and press No Backorder','Orders; Transfer','The delivery is Done with 3 and nothing stays open. The line reads Quantity Delivered 3.00 and the order Fully Delivered. The salesperson is told that 2 stay undelivered (Odoo leaves an activity on the order)',X),
 ('Press Create Invoice on that order','Order','3 x 120.00: 360.00 + 36.00 = 396.00. Nothing more will come, so the order reads Fully Invoiced, as in Odoo, although 5 were ordered',A),
 ('Sell 1 desk and 500 chairs with Shipping Policy When all products are ready, and confirm','Orders > Other Info','The delivery stays Waiting although the desk is there. With As soon as possible it would be Ready for the desk. Cancel this order afterwards',A),
 ],
 ['Order Lines','Create Invoice: one order line (automation)','Stock availability: a quotation line changed (automation)','Stock availability: one line (automation)','Stock availability: one quotation (automation)','Stock availability shows on quotations (rule)','Inventory - Delivered quantity to Sales (automation, Transfer)','Sales - Delivery Status follows the order\'s deliveries (automation, Transfer)','A goods line is delivered by its delivery (rule)','Shipping Policy'],
 'addons/sale/models/sale_order_line.py:1059, :1089; addons/sale_stock/models/sale_order_line.py:199, :225 (part delivered, nothing open: invoiced); sale_stock/models/sale_order.py:93, :136 (shipping policy); sale_stock/models/stock.py:283 (a delivery closed short is reported on the order); tests/test_sale_stock.py:246 test_03_sale_stock_delivery_partial')

flow('SALES-05','Down payment first, the rest on the final invoice','Salesperson, accountant',
 'The customer pays 30% in advance and the last invoice takes exactly that off again.','main',
 ['TEST UAT SALES Buyer, both journals (SALES-01)'],
 [
 ('Confirm an order of 2 desks and 1 assembly','Sales > Orders','Untaxed 1,080.00, Tax 106.40, Total 1,186.40; Down Payment is offered',N),
 ('Press Down Payment with a Percentage of 0, then 120, then a Fixed Amount of 5,000.00','Order > Down Payment','No invoice is made and the user is told why each time: more than 0; not more than 100% of the order; not more than the total of the order, RM 1186.40',R),
 ('Press Down Payment: Percentage 30','Order > Down Payment','A draft invoice of 355.92 with one line per tax: 300.00 + 30.00 and 24.00 + 1.92, called Down payment of 30%, on account 440400 Customers Deposits. The order gets a heading Down Payments with two lines of quantity 0 marked (Draft); its Total stays 1,186.40 and it stays To Invoice',N),
 ('Confirm it in our journal and pay it in full','Invoicing > Invoices','Paid. The order\'s two lines now name the invoice number and its date',X),
 ('Try to change the price of a down payment line on the order','Order > Order Lines','Its fields are closed: the line is kept by its invoice',R),
 ('Press Create Invoice','Order','The final draft has the desks (1,000.00) and the assembly (80.00), and under Down Payments -300.00 and -24.00: Untaxed 756.00, Tax 74.48, Total 830.48. The order reads Fully Invoiced',N),
 ('Confirm it in our journal, pay it, and look at account 440400','Invoicing > Invoices; Journal Items','Paid. 355.92 + 830.48 = 1,186.40, the order total. On 440400 the 324.00 of the first invoice is taken back by the second: 0.00 left for this order',X),
 ('On a second order of 1 desk (550.00) make a Down Payment of a Fixed Amount of 200.00, then cancel that draft invoice','Orders; Invoices > Cancel','The draft is 181.82 + 18.18 = 200.00. After Cancel the order\'s line reads Down Payment (Cancelled)',A),
 ('Press Create Invoice on the second order','Order','The invoice is the full 550.00: a cancelled down payment is not taken off',N),
 ],
 ['Down Payment (button)','Create Invoice (button)','Sales Sub - A down payment line per tax (sub-process)','Sales - A down payment\'s order line follows its invoice (automation, Invoices)','A down payment line is kept by its invoice (rule)'],
 'addons/sale/wizard/sale_make_invoice_advance.py:112 (more than 0), :138 (percentage or fixed amount, one line per tax), :221 (wording and deposit account); addons/sale/models/sale_order.py:1519, :1570 (final invoice takes it off); sale_order_line.py:485 (wording). Odoo has no upper limit; the app refuses more than the order total, which is safer')

flow('SALES-06','Discounts, and prices with and without tax','Salesperson',
 'A discount on a line or on the whole order comes off to the cent, and a price that includes tax gives the same total.','main',
 ['TEST UAT SALES Buyer on Pricelist Default, which has no rule for our products'],
 [
 ('Quote 2 desks with Discount 15 typed on the new line, and 2 assemblies, and save','Sales > Orders > New Quotation','The typed discount is still 15.00 after saving. Desk subtotal 850.00. Untaxed 1,010.00, Tax 97.80, Total 1,107.80',N),
 ('Type 75.00 as Unit Price of the assembly and save, raise it to 3 and save, then put 80.00 and 2 back','Quotation > Order Lines','A price typed by hand stays: 75.00 after both saves. At the end the totals are 1,010.00, 97.80 and 1,107.80 again',N),
 ('Type a line Discount of 150, then press Apply Discount with a Global Discount of 150','Quotation','Both are refused: a line discount is at most 100, and "Invalid discount amount. A percentage cannot be more than 100."',R),
 ('Press Apply Discount: Global Discount (%) 10','Quotation > Apply Discount','Two discount lines, one per tax: -85.00 on 10% G and -16.00 on 8% S, each named with its tax. Untaxed 909.00, Tax 88.02, Total 997.02',N),
 ('Press Apply Discount again: Fixed Amount 100','Quotation > Apply Discount','It comes on top of the first one and the Total drops by exactly 100.00, to 897.02 (817.83 + 79.19)',N),
 ('Delete the two lines of the fixed discount','Quotation > Order Lines','Back to 909.00, 88.02 and 997.02',N),
 ('Confirm, look at the delivery, and press Create Invoice','Order','The delivery holds 2 desks only. The draft invoice has the four lines of the order with 15% on the desk: 909.00, 88.02, 997.02',X),
 ('Quote 1 desk with Tax Mode Tax Included','Sales > Orders > New Quotation','Unit Price 550.00, Untaxed 500.00, Tax 50.00, Total 550.00: the same total as without tax in the price',N),
 ('Type 110.00 as the price and save','Quotation > Order Lines','Untaxed 100.00, Tax 10.00, Total 110.00',N),
 ('Confirm it and press Create Invoice','Order','The invoice is Tax Included too: 100.00, 10.00, 110.00',N),
 ],
 ['Apply Discount (button)','Apply Discount: one product line (automation)','Apply Discount: one tax group (automation)','Discount lines count as delivered (automation)','Printed tax lines when an order line is deleted (automation)','Orders: Invoice Status when a line is deleted (automation)','Orders: Delivery Status when a line is deleted (automation)','Printed tax lines follow the order\'s tax mode (automation)','A discount in percent is at most 100 (rule)'],
 'addons/sale/wizard/sale_order_discount.py:33 (limit), :101 (every line, earlier discounts too), :56 (one line per tax); addons/sale/models/sale_order_line.py:591 (a manual price stays), :796 (discount follows the price list only when product, unit or quantity change); nocoly/DECISIONS.md > Orders · Discount')

flow('SALES-07','Quote faster: from a template, or from an earlier order','Sales manager, salesperson',
 'A standard offer is prepared once and becomes a customer\'s quotation in a minute.','main',
 ['TEST UAT SALES Dealer with the Dealer prices (made in SALES-02)'],
 [
 ('Try to save a template without a name, then save it as TEST UAT SALES Office starter: Quotation Duration 10; heading Furniture, 1 desk, 2 chairs; heading Services with Customer\'s Copy Hide Prices, 1 assembly; note "Delivery within two weeks."; terms "Balance on delivery."','Sales > Orders > New Quotation > Create Template','Without a name it is refused. With a name it is saved; no customer is asked for and the customer fields are not shown',R),
 ('Look for it in the lists and open it','Orders > Templates; Quotations & Orders','It stands under Templates only. Confirm, Send, Cancel and Create Invoice are not offered on it',N),
 ('Start a quotation: tick Create from Template and choose TEST UAT SALES Office starter','Sales > Orders > New Quotation','Before saving, the six lines, the terms and the Expiration in 10 days (2027-01-03 when made on 24 Dec) are filled in',A),
 ('Choose TEST UAT SALES Dealer and submit','New Quotation','The lines get the Dealer\'s prices: desk 450.00, chairs 2 x 120.00 less 5% = 228.00, assembly 80.00. Untaxed 758.00, Tax 74.20, Total 832.20',A),
 ('Open the printed quotation and close it','Quotation > printer icon > Quotation','Headings, products and the note stand in their order. Under Services the assembly shows no price of its own, only what the heading comes to. The total is 832.20',N),
 ('Add 1 chair more as an extra the customer may choose: tick Optional Line on it','Quotation > Order Lines','The extra is offered but not counted until the customer takes it (Odoo keeps it at quantity 0): the Total stays 832.20',N),
 ('Take the extra line off again, confirm, and press Create Invoice','Quotation','Headings and note go to no delivery. On the draft invoice each heading stands above its lines, in the order of the quotation. The chairs are not on it yet (invoiced on delivery)',X),
 ('Change the template to 2 desks, then make one more quotation from it','Orders > Templates','The first quotation keeps 1 desk; the new one starts with 2',N),
 ('The customer wants the same again: use Recreate on the confirmed order','Orders list > row menu > Recreate','A new Quotation with a new number, the same lines, today\'s date and a new Expiration. It has no delivery, no invoice and no customer reference from the old order',N),
 ],
 ['Orders (view Templates)','Orders: a record created as a template is ticked Is Template (automation)','Sales Sub - A heading or note on the invoice (sub-process)','Template Name is for templates (rule)','Create switch only on a new record (rule)','Is Template follows the Create switch on a new record (rule)','Create from Template only on a new quotation (rule)','Quotation Template fixed once saved (rule)','A template has no shipping policy or expected delivery (rule)','Quotation Template when starting from a template (rule)','Quotation Duration is for templates (rule)','A template shows only what it hands on (rule)','A section or a note carries no figures (rule)','Customer\'s Copy on a section or subsection only (rule)','Optional Line'],
 'addons/sale_management/models/sale_order.py:61 (validity), :85 (lines); sale_order_line.py:11 (optional: quantity 0 until taken); addons/sale/models/sale_order.py:1519 (headings on the invoice), :1025 (copy); nocoly/worksheets/16-orders.md §4 (optional lines not driven by anything), §14 (templates), row 17 of the buttons (Recreate)')

flow('SALES-08','Sell variants and a combo','Salesperson, warehouse clerk',
 'The customer picks a finish and a set price; each product goes out and is invoiced for its share.','main',
 ['TEST UAT SALES Desk and Chair with stock; TEST UAT SALES Dealer prices (SALES-02)'],
 [
 ('Make TEST UAT SALES Lamp (60.00, 10% G, 1 kg) with the attribute TEST UAT SALES Finish: White, and Brass with Extra Price 15.00. Count 10 of each into stock','Products > Products > Attributes & Variants; Stock','Two variants by themselves: White 60.00 and Brass 75.00, 10 on hand each',X),
 ('Make the choices TEST UAT SALES Choose a desk (the desk) and TEST UAT SALES Choose an extra (the chair, or the brass lamp with Extra Price Surcharge 5.00), and the combo product TEST UAT SALES Desk set at 560.00 with both choices','POS Configuration > Product Combos; Products','Combo Price reads 500.00 and 75.00, the cheapest product of each choice',X),
 ('Quote 2 brass lamps and 1 white lamp to the Buyer. Then add a rule for the variant Brass at a Fixed Price of 70.00 to TEST UAT SALES Dealer prices and quote the same to the Dealer','Sales > Orders > New Quotation; Products > Pricelists','Each variant is offered by its finish. Buyer: 150.00 and 60.00. On the rule the Variant can be chosen because the lamp has two. Dealer: 140.00 and 60.00',N),
 ('Quote 2 desk sets without choosing the extra, and press Confirm','Sales > Orders','The user is told to choose one of TEST UAT SALES Choose an extra. Confirm does nothing but say "A combo on this order has no products yet. Choose one from each choice under Combo Choices on its line, save, and confirm again."',R),
 ('Choose the brass lamp and save','Quotation > Order Lines > Combo Choices','Two lines come under the combo: desk 2 x 486.96 and lamp 2 x 78.04 (73.04 + 5.00). The combo\'s own line is 0.00. Untaxed 1,130.00, Tax 113.00, Total 1,243.00',A),
 ('Raise the set to 3, then give it Discount 10','Quotation > Order Lines','The products follow: 1,695.00, 169.50, 1,864.50; then with 10% on each product 1,525.50, 152.55, 1,678.05',A),
 ('Delete only the lamp\'s line, then change the choice to the chair, then back to the brass lamp','Quotation > Order Lines','The deleted line comes back. With the chair the second line is the chair at 73.04; with the lamp it is the lamp at 78.04 again',A),
 ('Set 2 sets without discount and confirm','Quotation','The delivery has 2 desks and 2 brass lamps and no line for the set. What the set holds can no longer be changed',X),
 ('Validate the delivery and press Create Invoice','Transfer; Order','Fully Delivered. The draft has the heading TEST UAT SALES Desk set x 2 and the two products: 1,130.00, 113.00, 1,243.00. The order reads Fully Invoiced',N),
 ('On another quotation add a desk set, save, and delete the set\'s line','Quotation > Order Lines','Its products go with it and the total is back to what it was',A),
 ],
 ['Order Lines','Combo Choices','Sales - A combo brings its products (automation)','Sales - A deleted combo takes its products along (automation)','Sales - A combo\'s discount is its products\' (automation)','Sales Sub - One product of a combo (sub-process)','Combo Choices on a combo only (rule)','A combo\'s price is its products\' (rule)','A combo\'s product follows the combo (rule)','What a combo holds is fixed once the order is confirmed (rule)','Variant for a product with several variants (rule, Price Rules)'],
 'addons/sale/models/sale_order_line.py:736 (share by the cheapest product of each choice, the last one takes the cent, plus the extra price), :1547 (heading "name x quantity" on the invoice); sale_order.py:942 (one product from each choice)')

flow('SALES-09','Charge for the delivery','Sales manager, salesperson, warehouse clerk',
 'Each way of shipping has its price, is offered only where it works, and the charge ends on the invoice.','main',
 ['TEST UAT SALES Delivery charge (service), chairs of 5 kg and desks of 20 kg, customers in Selangor and in Johor'],
 [
 ('Make the methods TEST UAT SALES Van (Fixed Price 30.00, free above 1,000.00, States Selangor) and TEST UAT SALES Courier (Based on Rules: Weight <= 10 costs 12.00; Weight <= 50 costs 15.00 + 1.00 x weight; Margin on Rate 10, Fixed Margin 2.00), both with our Delivery Product','Inventory > Warehouse Setup > Delivery Methods; Delivery Price Rules','Saved. The rules are named by themselves, "if weight <= 10.00 then fixed price 12.00". Only services are offered as Delivery Product',N),
 ('Try Margin on Rate -150, a rule without Maximum Value, and Free if order amount is above without an Amount','Delivery Methods; Delivery Price Rules','All three are refused; the margin says "Margin cannot be lower than -100%."',R),
 ('Set TEST UAT SALES Van as Delivery Method of TEST UAT SALES Buyer store. Quote 4 chairs to the Buyer and press Add Shipping','Contacts; Order > Add Shipping','The window proposes the Van. After it the order has one line of 30.00 + 2.40 tax and Delivery Method TEST UAT SALES Van: Untaxed 510.00, Tax 50.40, Total 560.40',A),
 ('Raise the chairs to 10 (1,320.00 with tax) and press Add Shipping again','Order','The same line is updated, not a second one: 0.00 and (Free Shipping). Delivery Message: "The shipping is free since the order amount exceeds 1000.00."',N),
 ('Go back to 4 chairs (20 kg) and press Add Shipping with the Courier','Order','(15.00 + 20 x 1.00) x 1.10 + 2.00 = 40.50. Untaxed 520.50, Tax 51.24, Total 571.74',N),
 ('Press Add Shipping where it cannot work: the Courier for 3 desks (60 kg), and the Van for TEST UAT SALES Dealer in Johor','Two other quotations','Nothing is added. The user reads "Not available for current order" and "Error: this delivery method is not available for this address."',R),
 ('Confirm the order of 4 chairs, validate its delivery and press Create Invoice','Order; Transfer','The delivery has Carrier TEST UAT SALES Courier, Weight 20.00 and after Validate Shipping Cost 40.50. The order reads Fully Delivered; the draft holds the chairs and the charge: 571.74',X),
 ('Press Add Shipping again on that invoiced order','Order','Refused: the shipping costs of an order that was invoiced cannot be updated',R),
 ('Make TEST UAT SALES Own truck (Fixed Price 25.00, Invoicing Policy Real cost), use it for 1 desk, confirm and validate the delivery','Delivery Methods; Order; Transfer','On the quotation the line is 0.00 with "(Estimated Cost: RM 25.00)". After the delivery the line is 25.00',A),
 ('Delete the shipping line of a quotation; then do the same on a confirmed order that is not invoiced yet','Order > Order Lines','Both times the line goes and Delivery Method on the order is empty again. Odoo lets a delivery charge be taken off a confirmed order, unlike other lines',A),
 ('Archive TEST UAT SALES Van, look for it in Add Shipping, and unarchive it','Delivery Methods > Archive, Unarchive','Archived, it stands in the Archived view and is not offered. Unarchived, it is offered again',N),
 ],
 ['Delivery Methods','Delivery Price Rules','Add Shipping (button)','Archive (button, Delivery Methods)','Unarchive (button, Delivery Methods)','Inventory - name of a delivery price rule (automation)','Sales - The delivery method Add Shipping starts with (automation)','Sales - No delivery line, no delivery method (automation)','Sales - No delivery line, no delivery method (a line deleted) (automation)','Inventory - shipping cost of a validated delivery (automation, Transfer)','Inventory: margin not below -100% (rule)','Free above an amount: which one (rule)','Prices by rule: no fixed price, A fixed price: no rules and margins (rules)','Delivery Message only when there is one (rule)'],
 'addons/delivery/models/delivery_carrier.py:192 (address), :299 (margins), :310 (free above), :493 (rules); delivery/models/sale_order.py:54 (invoiced charge), :203 (the line); delivery/models/sale_order_line.py:28, :46 (a charge can be deleted from a confirmed order); addons/stock_delivery/models/sale_order.py:21 and stock_picking.py:186 (real cost)')

flow('SALES-10','The customer changes the order after confirming it','Salesperson, warehouse clerk',
 'More, less, another place, another day: the open delivery follows, and what is already delivered or invoiced is protected.','exception',
 ['Desks and chairs in stock; no invoice yet'],
 [
 ('Confirm an order of 4 desks, then raise the line to 6','Order > Order Lines','Within a minute the open delivery asks for 6 desks. There is still one delivery',A),
 ('Lower the line to 3','Order > Order Lines','The open delivery asks for 3 and releases the rest. The salesperson is told',A),
 ('Add 2 chairs to the confirmed order','Order > Order Lines','They join the same open delivery',A),
 ('Try to delete the chair line, change the desk line\'s Product or Unit, and change the order\'s Customer, Pricelist or Warehouse','Order','None is possible on a confirmed order. The unit price can still be changed',R),
 ('Set the chair line to 0','Order > Order Lines','Accepted (Odoo asks for exactly this instead of deleting). The delivery no longer sends chairs',N),
 ('Change the Delivery Address to TEST UAT SALES Buyer and set Delivery Date 2027-01-05','Order','The open delivery takes the new Contact and Deadline 2027-01-05',A),
 ('Deliver 2 of the 3 desks with a backorder, then try to lower the line to 1','Transfer; Order','Refused: "The ordered quantity of a sale order line cannot be decreased below the amount already delivered. Instead, create a return in your inventory."',R),
 ('Tick Locked and save','Order','The lines, addresses and Delivery Date are closed and Cancel is gone. Create Invoice and the delivery still work. After unticking it all is open again',R),
 ('Press Create Invoice, then look at the desk line','Order','Unit Price and Taxes of the invoiced line are closed',R),
 ('Raise the desks from 3 to 5','Order','The order is To Invoice again for 2 desks, and the open delivery grows to 3 (1 + 2). Create Invoice makes a draft of 2 desks: 1,000.00 + 100.00',A),
 ],
 ['Locked','Inventory - A changed line on a confirmed sales order asks for a delivery check (automation)','Inventory - The deliveries of a confirmed sales order follow its lines (automation)','Inventory Sub - One line of a confirmed sales order reaches its delivery (automation)','Inventory - A new delivery address on a sales order reaches its open deliveries (automation)','Inventory - a new Delivery Date on a sales order goes to its open deliveries (automation)','The lines of a confirmed order cannot be removed (rule)','The product, the type and the unit of a line are fixed once the order is confirmed (rule)','The line unit is fixed once the order is confirmed (rule)','The quantity is not lowered below what was delivered (rule)','A locked or cancelled order is closed for editing (rule)','The price and the taxes are fixed once the line is invoiced (rule)','The warehouse is fixed once the order is confirmed (rule)','Shipping Policy is fixed once the quotation is confirmed (rule)'],
 'addons/sale/models/sale_order_line.py:1264, :1279, :1401, :1457, :1489; addons/sale_stock/models/sale_order_line.py:390, :431; sale_stock/models/sale_order.py:165 (deadline); tests/test_sale_stock.py:1506, :1719 (lowering reaches the open delivery); addons/sale/views/sale_order_views.xml:502. Odoo only warns about a new address; the app passes it on')

flow('SALES-11','Cancel an order and bring it back','Salesperson',
 'A cancelled order leaves nothing half done, and can start again.','exception',
 ['Desks in stock'],
 [
 ('Press Cancel on a quotation, look at it, and press Set to Quotation','Orders','Cancel asks first. Cancelled: the lines and dates are closed, only Set to Quotation (and the activity buttons) are offered. Set back, it is an open Quotation again',N),
 ('Make and confirm an order of 5 desks and make its draft invoice, then press Cancel','Order','The question says "Draft invoices and open deliveries are cancelled too." After it: order Cancelled, delivery Cancelled and its 5 desks free again, draft invoice Cancelled. Delivery Status Cancelled, Invoice Status Nothing to Invoice',A),
 ('Press Set to Quotation and Confirm again','Order','A Sales Order again with a new delivery for 5 desks; the old one stays Cancelled. Invoice Status To Invoice, Create Invoice makes a new draft',A),
 ('Confirm that invoice in our journal, deliver 2 desks with a backorder, and press Cancel','Order','The order is Cancelled. What is done stays: the invoice is Posted, the delivery of 2 is Done. Only the backorder is Cancelled',A),
 ('Tick Locked on another confirmed order','Order','Cancel is not offered: a locked order must be unlocked first',R),
 ('Select two quotations in the list and press Mark as Sent, then Confirm','Orders list > select > button','Both turn Quotation Sent and then Sales Order, each with its own delivery',N),
 ('Cancel both again and look at their products','Orders; Products','Sold of the desk goes back to what it was before this step',A),
 ],
 ['Cancel (button)','Set to Quotation (button)','Confirm (button)','Mark as Sent (button)','Inventory - A cancelled sales order cancels its open deliveries (automation)','Sales - A cancelled order cancels its draft invoices (automation)','Sales - A confirmed or cancelled order counts its products again (automation)','Sales Sub - A product of an order is counted again (automation)','The lines of a cancelled sales order are closed (rule)','A cancelled order keeps its salesperson (rule)'],
 'addons/sale/models/sale_order.py:1344 (locked, draft invoices), :1073 (back to quotation); addons/sale_stock/models/sale_order.py:263 (open deliveries only); tests/test_sale_stock.py:396 test_05_confirm_cancel_confirm')

flow('SALES-12','Goods come back: return, credit note and refund','Salesperson, warehouse clerk, accountant',
 'What the customer returns is back in stock, off the invoice and paid back.','exception',
 ['Chairs (invoiced on delivery) and desks (invoiced on order) in stock'],
 [
 ('Sell 5 chairs, deliver all, invoice (600.00 + 60.00 = 660.00) and confirm the invoice in our journal','Orders; Transfer; Invoices','Fully Delivered and Fully Invoiced',X),
 ('On the delivery press Create Return, take back 2 chairs and validate the return','Transfer > Create Return','A return from the customer to WH/Stock, linked by Return Of. 2 chairs are back on hand. The order line reads Quantity Delivered 3.00 and Quantity To Invoice -2.00; the order is To Invoice',X),
 ('Press Create Invoice on the order','Order','Not an invoice but a draft customer credit note for 2 chairs: 240.00 + 24.00 = 264.00, with Reversal of the first invoice',N),
 ('Confirm the credit note and set it against the open invoice','Invoices > Confirm, Add','Both are matched: the invoice has 396.00 left to pay. The order reads Fully Invoiced again (3 delivered, 3 invoiced, nothing open)',X),
 ('Sell 3 desks, deliver, invoice (1,650.00) and pay in full. One desk is damaged: return 1','Orders; Transfer; Invoices','Quantity Delivered 2.00. The desk is invoiced on order, so the order stays Fully Invoiced',X),
 ('On the invoice press Credit Note with the reason "TEST UAT SALES damaged desk", set the quantity to 1 and confirm','Invoices > Credit Note','A credit note of 500.00 + 50.00 = 550.00 with the reason. On the order Quantity Invoiced reads 2.00 and the order is To Invoice for 1',X),
 ('Lower the desks on the order to 2, what the customer kept','Order','Accepted, because 2 were delivered. The order is Fully Invoiced and Fully Delivered and no new delivery is made',A),
 ('Pay the credit note back from our bank','Credit note > Pay','Paid; a payment of 550.00 out of TEST UAT SALES Bank',X),
 ('Sell 1 desk, deliver it and take it back in full','Orders; Transfer','Quantity Delivered 0.00. Delivery Status Nothing to Deliver (Odoo leaves it empty)',A),
 ],
 ['Create Invoice (button)','Orders: Invoice Status follows its lines (automation)','Orders: Delivery Status follows its lines (automation)','Inventory - Delivered quantity to Sales (automation, Transfer)','Orders: Invoice Status when an invoice\'s Status changes (automation, Invoices)'],
 'addons/sale_stock/tests/test_sale_stock.py:177 test_02_sale_stock_return (after the refund the order is invoiced), :667 test_11_return_with_refund; addons/sale_stock/models/sale_order.py:93 (all returned: no status); addons/sale/models/sale_order.py:1701 (negative total becomes a credit note)')

flow('SALES-13','Invoice several orders at once, close an order, spot extra work','Accountant, sales manager',
 'At month end one customer gets one invoice, a finished order stops asking, and work beyond the order is noticed.','main',
 ['TEST UAT SALES Buyer'],
 [
 ('Confirm three orders for the Buyer: A 1 desk, B 2 assemblies, C 1 desk with Delivery Address TEST UAT SALES Buyer','Sales > Orders','All three are To Invoice: 550.00, 172.80, 550.00. C keeps the delivery address chosen by hand on the new form',N),
 ('Select the three in the list and press Create Invoice, One Invoice For: Each customer','Orders list > select > Create Invoice','Two drafts. A and B are on one invoice of 722.80 with both numbers as Source Document and a heading per order. C has its own, because it goes to another address. All three orders read Fully Invoiced',N),
 ('Confirm two more orders and do the same with Each order','Orders list > select > Create Invoice','Two drafts, one per order',N),
 ('Look at an order that is Fully Invoiced','Order','Create Invoice and Down Payment are not offered, so nothing is invoiced twice',R),
 ('On a new confirmed order of 1 desk tick Invoicing Closed, then untick it','Order','Ticked: the order reads Fully Invoiced and Create Invoice is gone. Unticked: To Invoice again',A),
 ('On order B type Quantity Delivered 3 for the assembly (2 ordered and invoiced)','Order B > Order Lines','Invoice Status Upselling Opportunity',A),
 ('Raise the assembly on order B to 3 and invoice it','Order B','The order is To Invoice for 1; the draft is 80.00 + 6.40 = 86.40; then Fully Invoiced',N),
 ],
 ['Create Invoice (button)','Invoice one order (sub-process)','Orders: Invoice Status follows the order\'s own Status (automation)','Invoicing Closed'],
 'addons/sale/models/sale_order.py:1501 (what orders on one invoice share), :1570 (grouping), :620 (statuses); sale_order_line.py:1089 (upselling); the heading per order is the app\'s own, after Odoo 20')

flow('SALES-14','Look after open quotations','Salesperson',
 'Warnings, doubles, missing stock, late answers and the next call are seen before the order is confirmed.','main',
 ['TEST UAT SALES Buyer and Dealer; an activity plan for orders is made in step 8'],
 [
 ('Write Message for Sales Order "TEST UAT SALES ask for a PO number" on the Buyer and Sales Order Line Warning "TEST UAT SALES order 3 weeks ahead" on the chair. Quote a chair to the Buyer','Contacts > Notes; Products > Sales; New Quotation','Both warnings show, one on the order and one for the product. The quotation can still be saved. Take both texts off afterwards',A),
 ('Make two quotations for the Buyer with the same Customer Reference TEST UAT SALES PO-2002, then cancel one','Orders','Each says "This quotation might be a duplicate" and names the other. After the cancel the notice is gone on the one that is left',A),
 ('Quote 5 chairs and then 500 chairs','Quotation > Order Lines','5: In Stock. 500: Not Enough Stock, with what is available',A),
 ('The quotation was made for the wrong customer: change it from the Buyer to the Dealer','Quotation','Addresses, Payment Terms and Pricelist become the Dealer\'s and the lines take the Dealer\'s prices',A),
 ('Set Expiration to 2026-12-20 on a quotation','Orders > Expired Quotations','It is listed as expired. Share for Signature is not offered on it. The salesperson can still confirm it, as in Odoo',N),
 ('Open My Quotations','Orders > My Quotations','Only quotations of the user, no confirmed or cancelled order and no template',N),
 ('Press Schedule Activity: Call, tomorrow, "TEST UAT SALES ask for an answer". Then mark it done','Quotation > Schedule Activity; Activities','The activity stands on the quotation and in My Activities. Marked done, it leaves the open ones',X),
 ('Make the plan TEST UAT SALES Follow-up (Order: Call after 2 days, To-Do after 7 days) and press Launch Plan on a quotation','Activities > Activity Plans; Quotation > Launch Plan','Two activities on the quotation, due 2 and 7 days after the plan date, for the user',X),
 ('Open the Send window, read it and close it without sending','Quotation > Send','The message is ready with the customer, the number and the total, and can be changed; Copy To is empty. Closed, the quotation is still a Quotation. (The sending itself is skipped: it would send a message out)',N),
 ('Type Prepayment Percentage 130, then 30; then type a Prepayment Amount of half the total','Quotation > Other Info','130 is refused: "Prepayment percentage must be a valid percentage." With 30 the amount is 30% of the total; with half the total the percentage becomes 50. When a line is deleted the amount follows the new total',R),
 ],
 ['Orders (views Expired Quotations, My Quotations)','Send (button, window only)','Schedule Activity (button)','Launch Plan (button)','Sales - A changed customer brings their own addresses (automation)','Sales - An order with the same customer reference is pointed out (automation)','Sales Sub - Look for orders with the same reference (automation)','Stock availability: a quotation\'s delivery date or status changed (automation)','Prepayment Amount follows the Prepayment (automation)','Prepayment follows a typed Prepayment Amount (automation)','Prepayment Amount follows the order lines (automation)','Prepayment Amount when an order line is deleted (automation)','Prepayment is a valid percentage (rule)','The sales warning only when there is one (rule)','Products with a sales warning only when there are some (rule)','Possible duplicates, when there are some (rule)'],
 'addons/sale/models/sale_order.py:701 (same customer and reference), :763 (expired), :835 (warnings), :871 (prepayment), :444, :432 (another customer); addons/sale_stock/models/sale_order_line.py:78 (stock on a quotation)')

flow('SALES-15','An export order in Singapore dollars','Salesperson, accountant',
 'A customer abroad is quoted in their currency, without local tax, and the books still read ringgit.','main',
 ['TEST UAT SALES Overseas (Singapore); exchange rates for SGD (3.2136 on 22 Dec, 3.2073 on 23 Dec 2026, a new one each day at 18:00)'],
 [
 ('Make TEST UAT SALES Singapore prices in SGD with the desk at a Fixed Price of 160.00, and give it to TEST UAT SALES Overseas together with Incoterm FOB, Port Klang','Products > Pricelists; Contacts','Saved. The rule shows its price in SGD',N),
 ('Quote 2 desks and 10 chairs to that customer','Sales > Orders > New Quotation','Amounts in S$. Desk 160.00; chair 120.00 / 3.2073 = 37.41 (with the newest rate up to the order date). Fiscal Position Foreign Trade, tax 10% G replaced by EX (0%). Untaxed and Total 694.10. Incoterm FOB, Port Klang',A),
 ('Read the ringgit figures, then set Quotation/Order Date to 2026-12-22 and back','Quotation','Currency Rate 3.2073, Total (MYR) 2,226.19. Dated 22 Dec: 3.2136 and 2,230.56. (With a newer rate, work the figures out with it)',A),
 ('Open the printed quotation and close it','Quotation > printer icon > Quotation','All amounts are in S$ and no RM is shown',N),
 ('Confirm, validate the delivery and press Create Invoice','Order; Transfer','The draft invoice is in SGD: 694.10, tax 0.00, Incoterm FOB, Port Klang, Fiscal Position Foreign Trade',X),
 ('Confirm the invoice in our journal and read its journal items','Invoices > Journal Items','Posted. The receivable is SGD 694.10, booked as ringgit at the rate of the invoice date; the items balance',X),
 ('Try to change the Currency of the Singapore price list','Products > Pricelists','Closed, because an order uses it',R),
 ],
 ['Pricelists (Currency)','Sales - An order in another currency takes its exchange rate (automation)','Sales Sub - An order\'s exchange rate (automation)','Orders: fiscal position from the customer (automation)','Orders: swap the lines\' taxes when the fiscal position changes (automation)','Only in another currency (rule)','Currency of an order in another currency (rule)','Currency of a pricelist in another currency (rule)','The currency is fixed once a quotation uses the pricelist (rule)'],
 'addons/sale/models/sale_order.py:412 (fiscal position by the delivery address), :455, :460 (currency and rate of the order date); addons/account/models/partner.py:154 (tax replaced); addons/l10n_my/data/template/account.tax-my.csv:46 (EX for export); addons/product/models/product_pricelist_item.py:628 (conversion)')

flow('SALES-16','Sell goods the vendor sends straight to the customer','Salesperson, buyer',
 'An item we do not keep is bought for the order and never enters our warehouse.','main',
 ['TEST UAT SALES Buyer; the route Dropship and the operation type Dropship'],
 [
 ('Make TEST UAT SALES Vendor (no email) and the product TEST UAT SALES Safe (900.00, cost 600.00, 10% G) with this vendor at 600.00','Contacts; Products > Vendors','Saved; no stock',X),
 ('Sell 2 safes to the Buyer with Route Dropship on the line, and confirm','Sales > Orders','Untaxed 1,800.00, Total 1,980.00. No delivery from our warehouse. One request for quotation is made for TEST UAT SALES Vendor: 2 x 600.00, Source the order\'s number, to be delivered to the customer\'s delivery address',A),
 ('Press Confirm Order on the request','Purchase > Purchase Orders','A Dropship transfer from Vendors to Customers for 2 safes, seen on the sales order too',X),
 ('Validate the transfer','Inventory > Transfer','The sales line reads Quantity Delivered 2.00 and the order Fully Delivered; the purchase order has 2 received; On Hand of the safe stays 0.00',X),
 ('Press Create Invoice on the sales order','Order','A draft of 1,800.00 + 180.00 = 1,980.00; the order reads Fully Invoiced',N),
 ('Do the same with a product that has no vendor','Sales > Orders','No request is made and the order says why: "A dropship product has no vendor: add one under the product\'s Vendors."',R),
 ],
 ['Order Lines > Route','Sales - a line bought for dropship (automation)','Inventory Sub - buy one dropship line (automation)','Inventory - Sales Order creates Delivery (automation)','Delivery Message only when there is one (rule)'],
 'addons/stock_dropshipping/models/sale.py:42; addons/sale_stock/models/sale_order_line.py:199 (delivered by the dropship); nocoly/LIVE-STATE.md (Teh Li Wei, 18 Dec: dropship)')

flow('SALES-17','The sales reports say what the orders say','Sales manager',
 'The four sales pages agree with the records behind them, before and after a sale.','reporting',
 ['Orders and invoices of the flows before'],
 [
 ('Read the six figures and compare each with the filtered list of orders at the same moment','Dashboards > Sales Operations Dashboard','To Confirm = quotations sent; To Deliver = sales orders Not or Partially Delivered; To Invoice; To Upsell; Sales Orders (YTD) and Sales Revenue (YTD) = sales orders dated this year, with tax, in ringgit. Every figure equals the count or sum of the records',N),
 ('Press Add New Order, enter 1 desk for the Buyer, confirm, and refresh the page','Sales Operations Dashboard > Add New Order','The new quotation form opens. After the confirm: To Deliver +1, To Invoice +1, Sales Orders +1, Sales Revenue +550.00, and the order is first in the list',A),
 ('Read the figures and charts, then set Order date to today','Dashboards > Sales Performance Dashboard','Confirmed sales grew by 500.00 (before tax). Open quotations and their value leave templates out. With today picked, the figures, Top customers and Top products show today\'s orders only and agree with the list',N),
 ('Click Confirmed sales and a bar of Top customers','Sales Performance Dashboard','The records behind the figure open, and add up to it',N),
 ('Compare Overdue invoices, Amount overdue and Received this month with the invoices. Then make an invoice for the Buyer dated 2026-11-20 (due 2026-12-20) in our journal, confirm it, read the page, credit it in full and read the page again','Sales Performance Dashboard; Invoices','The figures equal the posted customer invoices past their due date that still have something to pay, and what customers paid this month, our payments included. Our late invoice adds 1 and its total; credited in full it no longer counts as overdue',X),
 ('Find our customers and products','Dashboards > Sales Analysis','By product: desk with ordered, delivered, invoiced, to invoice and amount equal to the sums of our order lines. By customer, By salesperson, By category, By source and By campaign show the same total as Sold',N),
 ('Look for the export order','Sales Analysis; Sales Performance Dashboard','It counts with its ringgit value (2,226.19 at rate 3.2073), not with 694.10',A),
 ('Compare the two charts with the list of opportunities below them','Dashboards > Sales Manager Dashboard','Number and expected revenue per stage equal the opportunities that are not lost',X),
 ('Cancel the order of step 2 and refresh','Orders; Sales Operations Dashboard','The figures are back to what they were in step 1',A),
 ],
 ['Sales Operations Dashboard','Sales Performance Dashboard','Sales Manager Dashboard','Sales Analysis'],
 'the charts\' own descriptions, read live 24 Dec 2026; addons/sale/report/sale_report.py (confirmed orders, untaxed, company currency); nocoly/worksheets/23-sales-dashboard.md §1')

NC=[
 ('Send (button): the email itself','Would send a message out. Only its window is opened and read (SALES-14 step 9). With it: Sales Sub - A product\'s documents go with the email'),
 ('Share for Signature (button), Signed: confirm the order (automation), Signature, Signed By, Signed On, Signing Link','The button makes a public link outside the app. Only checked: it is not offered on an expired quotation (SALES-14)'),
 ('Send Pro-Forma Invoice (button)','Pro-Forma Invoices is off on the company and company settings may not be changed; it would also send an email. The button is not offered today'),
 ('Credit limit: Credit Warning, Sales - What the customer of an order owes (automation), The credit warning only when there is one (rule)','Sales Credit Limit is off on the company, so there is no warning today, as in Odoo. Company settings may not be changed'),
 ('Sales - A confirmed order is locked (automation)','Lock Confirmed Sales is off on the company. Locking by hand is tested in SALES-10 and SALES-11'),
 ('Sales - A confirmed order was deleted (automation)','Delete is switched off on Orders (rule DEL-01, 24 Dec), so no user reaches it'),
 ('Sales - An order made without the form gets what the form fills; Sales - An order made without the form takes the shipping policy of the company; Sales - An order line made without the form gets what the form fills; Sales - A line made without the form takes the delivery time of its product; Sales - A pricelist made without the form gets what the form fills in','They start only for imports, the API or other workflows. We test through the screen and may not import files. Lines made by our own buttons (discount, shipping, down payment) prove part of it'),
 ('Exchange rate missing, No exchange rate yet (rule), the refusal to confirm without a rate','Every active currency has a rate, and currencies and rates may not be changed'),
 ('Project, Tasks, Timesheets, Hours Recorded, Expenses and Analytic Distribution on an order: Sales - The lines of an order take its project\'s analytic account; Sales - A new order line takes its project\'s analytic account; Sales Sub - An order line takes its project\'s analytic account; Analytic - The shares of a deleted sales order line go with it; Sales - The services of a confirmed order make their projects and tasks; Sales - A service added to a confirmed order makes its project and its task; Sales Sub - A service makes its project and its task; Sales - Another quantity of a service changes its task\'s hours; Sales - An order line\'s hours are its delivered quantity; Sales - A cancelled order is told to its projects\' managers; Sales Sub - The project of a cancelled order; Project - What a project has still to invoice; Project Sub - What the project of an order has still to invoice; Project Sub - What the project of a credited order has still to invoice; rules Timesheets shown when there are some, Tasks shown when there are some, Projects shown when there are some, Expenses shown when there are some, The hours worked are its delivered quantity','The chain project, task, timesheet to invoice belongs to the module project; expenses to hr; analytic accounts to finance'),
 ('Repairs and Manufacturing Orders on an order (rules Repairs shown when there are some, Manufacturing Orders shown when there are some); Repair - A line under warranty stays free; kits: Inventory Sub - One kit line of a confirmed sales order reaches its delivery','Repair belongs to service, kits and manufacturing to mrp'),
 ('Opportunity, Campaign, Medium, Source on an order, CRM - A confirmed order raises the expected revenue','Lead to quotation belongs to crm'),
 ('Sales - An order belongs to its salesperson; Sales - A line belongs to the salesperson of its order (automations)','Seen only from another person\'s account; roles belong to master and Select Role may not be used. We check that the salesperson is the owner of our orders'),
 ('Delivery in two or three steps, lots and serial numbers, batches, exchange on a return','Belong to wms'),
 ('Products - Told when a deleted price list was used by others, Price Rules: check the chains after a deletion','Delete is switched off on Pricelists; a rule deleted from its price list is tried when the loop of SALES-02 is undone'),
 ('Orders of more than 100 lines, more than 100 orders in one Create Invoice','Too many records for a shared live app; the limits are written on the buttons and in the workflows'),
 ('Paying online (prepayment that confirms the order)','No payment provider and no customer portal. Only the prepayment figures are tested (SALES-14)'),
]
out={'module':'sales','flows':F,'not_covered':[{'item':a,'why':b} for a,b in NC]}
os.makedirs(f'{UAT}/flows',exist_ok=True)
json.dump(out,open(f'{UAT}/flows/sales.json','w'),ensure_ascii=False,indent=1)
print(len(F),'flows',sum(len(f['steps']) for f in F),'steps',len(NC),'not covered')
for f in F: print(f['id'],'|',f['name'],'|',len(f['steps']),'steps |',{t:sum(s['type']==t for s in f['steps']) for t in (N,R,A,X)})
