"""Flows WMS-13 to WMS-24, what is not covered, and the writer of flows/wms.json."""
import json, os
from wms_flows_a import flow, F

flow('WMS-13', 'Reorder from the vendor before the shelf is empty', 'Buyer, Warehouse worker',
     'The app says in time what to buy, orders the right quantity once, and the goods land on the shelf that asked for them.', 'main',
     ['Product TEST UAT WMS Filter: cost 6.00, packaging Carton, vendor price at Supplier 6.00 with 3 days lead time; 5 on UWA/Stock by a count (made in step 1)'],
     [
         ('n', 'New rule: Filter, Warehouse Main, Min 10, Max 40, Trigger Manual; leave Route and Vendor empty.', 'Reordering Rules > New',
          'Location becomes UWA/Stock, Route Buy, Vendor Supplier. On Hand 5, Forecast 5, To Order 35, Deadline today.'),
         ('r', 'Save a rule with Min 50 and Max 40; save a second rule for Filter at UWA/Stock.', 'Reordering Rules', 'Both are refused: Min may not be above Max; one rule for a product and a place.'),
         ('n', 'Set Multiple to the Carton and press Refresh Replenishment. Open the view To Replenish.', 'Reordering Rules', 'To Order 36 (35 rounded up to 3 Cartons). The rule is in the list.'),
         ('n', 'Press Order. Then press Refresh Replenishment.', 'Reordering Rules', 'A request for quotation for the Supplier (or a new line on its open one), Deliver To Main: Receipts, with 36 units (3 Cartons) at 6.00 = 216.00 before tax; Last Purchase Order names it. Forecast 41, To Order 0, so nothing is ordered twice.'),
         ('x', 'Confirm the request, receive and validate.', 'Purchase Orders, Transfer', 'On Hand 41 on the product and on the rule, To Order 0.'),
         ('n', 'Deliver 20 (21 left, above Min). Press Order To Max.', 'Transfer, Reordering Rules', 'After the delivery To Order stays 0. Order To Max orders 19 rounded up to 24 on a new request (the first is closed).'),
         ('n', 'Type Quantity To Order Override 7; then press Undo Manual Quantity.', 'Reordering Rules', 'To Order 7, then 0 again.'),
         ('n', 'Raise to Min 60 and Max 80. Press Snooze, 1 Week. Set Trigger Auto while it sleeps; undo that and clear Snoozed Until.', 'Reordering Rules', 'To Order 36 (80 - 45 = 35, full Cartons). Snoozed Until is today + 7 and the rule leaves To Replenish. An automatic rule cannot be snoozed: refused.'),
         ('n', 'Press Automate.', 'Reordering Rules', 'Trigger is Auto and the 36 are ordered at once: the line on the open request goes from 24 to 60. Set the Trigger back to Manual.'),
         ('n', 'Two more rules: Gasket at Shelf B (Min 20, Max 30; 5 there) and Drill at UWA/Stock (Min 5, Max 8; 4 there; Supplier 150.00). Choose both in the list and press Order.', 'Reordering Rules (several rules)', 'One message about both. The Supplier\'s open request gets two lines: Gasket 25, Drill 4.'),
         ('a', 'Confirm the request and receive it.', 'Purchase Orders, Transfer', 'The Gaskets go to Shelf B, the place of the rule: 30 there. The Filters go to UWA/Stock.'),
         ('n', 'On the product press Replenish: Filter 5, Warehouse Main, in 10 days.', 'Product Variants > Replenish', 'A request with 5 Filters and that date; no lasting rule is left in the list of rules.'),
         ('r', 'Rule for Hinge, which has no vendor: Min 100, Max 100. Press Order.', 'Reordering Rules', 'Nothing is ordered and the rule says why (no vendor price, or no route that supplies it).'),
     ],
     ['Reordering Rules', 'Reordering Rules › Refresh Replenishment (button)', 'Reordering Rules › Order (button)', 'Reordering Rules › Order To Max (button)', 'Reordering Rules › Undo Manual Quantity (button)', 'Reordering Rules › Snooze (button)', 'Reordering Rules › Automate (button)', 'Product Variants › Replenish (button)',
      "Inventory - a reordering rule's Warehouse sets its Location (automation)", "a rule with no route takes its product's route, a rule with no vendor takes its product's first vendor, a rule finds the location its stock rule supplies (automations)", 'Inventory - a saved reordering rule works out its numbers (automation)', 'Min must not exceed Max, one rule per product and location, only a manual rule can be snoozed (rules)'],
     'addons/stock/models/stock_orderpoint.py:125-134 (deadline), :257-259, :346-374 (order, order to max, automate), :421-480 and :791-799 (quantity, rounded up to the multiple), :101; wizard/stock_orderpoint_snooze.py; purchase_stock/models/stock_rule.py:97-160 (one open request per vendor); TEST-RUN-2026-12.md F03-3, F03-5; BUSINESS-RULES.md N43')

flow('WMS-14', 'Refill the picking shelf, and supply the branch from the main warehouse', 'Warehouse worker, Inventory Administrator',
     'Goods are asked for inside the company: the picking shelf from the bulk place, the branch from the main warehouse, and goods on the road are never lost.', 'main',
     ['Bracket: 20 at the Branch (WMS-06), at least 80 free in Main (receive more if needed)', 'Product TEST UAT WMS Screw, cost 0.10 (made in step 2)'],
     [
         ('n', 'Place TEST UAT WMS Bulk under UWA/Stock. Route TEST UAT WMS Refill Shelf A (for products) with a rule: Pull From, type Main: Internal Transfers, Bulk to Shelf A, Take From Stock. Try to save the rule without its Source Location first.', 'Locations, Routes, Stock Rules', 'Without a source the rule is refused (the field is required). With it route and rule are saved.'),
         ('n', 'Count 200 Screws in Bulk and 5 on Shelf A. Rule: Screw at Shelf A, Min 20, Max 50, the own route. Press Order, then validate the transfer.', 'Stock, Reordering Rules, Transfer', 'To Order 45. An internal transfer Bulk to Shelf A with 45 is Ready. After Validate: Shelf A 50, Bulk 155, product 205.'),
         ('n', 'Rule: Bracket at UWB/Stock, Min 30, Max 45, route "Branch: Supply Product from Main". Press Order twice.', 'Reordering Rules', 'To Order 25. One transfer of Main: UWA/Stock to Inter-warehouse transit, 25, Ready. The rule shows Forecast 45 and To Order 0; the second press makes nothing.'),
         ('a', 'Validate it: the truck leaves.', 'Transfer', 'Main 25 less, 25 in transit, the Branch still 20. The receipt of the Branch (transit to UWB/Input) is Ready. No value changes.'),
         ('a', 'Validate the receipt, then the Storage transfer that follows.', 'Transfer', 'First 25 on UWB/Input, then 45 on UWB/Stock. Next Transfers shows the chain on each transfer.'),
         ('n', 'Raise the rule to Min 60, Max 75 and order 30. Only 18 fit on the truck: Create Backorder. Send the 12 later.', 'Reordering Rules, Transfer', 'The Branch expects 18, and 12 after the second trip. After all steps UWB/Stock holds 75.'),
         ('n', 'Order 10 more (Min 80, Max 85), then press Cancel Transfer in Main before it leaves.', 'Transfer, Reordering Rules', 'No receipt stays open at the Branch. The rule asks for 10 again.'),
         ('n', 'Order the 10 again and send them; only 9 arrive: No Backorder at the Branch. Then count the transit line 0 and Apply.', 'Transfer, Stock > Physical Inventory', 'UWB/Stock 84 after storage. 1 stays in Inter-warehouse transit and is listed in Physical Inventory. After the count it is written off: value -8.00.'),
     ],
     ['Routes', 'Stock Rules', 'Locations', 'Reordering Rules', 'Transfer', 'Inventory - next step after validation (automation)', 'Inventory - a cancelled operation cancels the next ones (automation)', 'rules that move goods need a source location (rule)'],
     'addons/stock/models/stock_rule.py:569-600 (rule of the place or of the place above), :290-330; stock_warehouse.py:702-760 (resupply through transit); stock_move.py:1228 (next step), :2208-2245 (cancel); stock_account/models/stock_location.py:36-41; TEST-RUN-2026-12.md F21')

flow('WMS-15', 'Bought only when a customer orders, then less is needed', 'Warehouse worker, Buyer, Salesperson',
     'Goods that are ordered for one customer are bought in that quantity, and the purchase follows when the customer wants less or nothing.', 'exception',
     ['Product TEST UAT WMS Motor: cost 40.00, routes Buy and Replenish on Order (MTO), Supplier 40.00; 3 in stock by a count (made in step 1)', 'Every person field on the orders reads Travis, checked before step 2, because the app sends a notice to buyer, responsible and salesperson'],
     [
         ('x', 'Sales order for 8 Motors to the Customer, Warehouse Main. Confirm.', 'Orders, Transfer, Purchase Orders', 'The delivery of 8 waits for its goods; the 3 in stock are not reserved for it. A request for quotation for the Supplier holds 8 at 40.00, with the number of the sales order as source.'),
         ('a', 'The customer needs only 5: lower the order line to 5. Read the run history.', 'Orders, Purchase Orders', 'Delivery 5, and the line of the request is 5 by itself. No failed run (on 24 Dec, 15:19 to 15:23, "Less is needed of what was ordered" failed here at What is to be done?; it was published again at 15:24).'),
         ('a', 'Now 7: raise the order line.', 'Orders, Purchase Orders', 'Delivery 7, request 7.'),
         ('x', 'Confirm the request, receive 7, validate the delivery.', 'Purchase Orders, Transfer', 'The delivery gets exactly these 7 and is Ready. After Validate: 3 still in stock, the order line shows 7 delivered.'),
         ('a', 'Second order for 4: confirm it and its request, then lower the order to 1.', 'Orders, Purchase Orders', 'The confirmed purchase stays 4. The buyer (Travis) gets a notice with product, both quantities and the purchase order.'),
         ('a', 'Cancel that sales order.', 'Orders', 'The delivery is cancelled. A notice says the goods are no longer needed; the purchase order stays until somebody cancels it. Cancel it.'),
         ('a', 'Third order for 2: confirm it, then the buyer cancels the request.', 'Orders, Purchase Orders, Transfer', 'The delivery no longer waits for the purchase: it takes 2 of the 3 in stock and is Ready. Cancel the order.'),
         ('r', 'The same with a product that has the route but no vendor.', 'Orders, Transfer', 'Nothing is bought. The order says so and the delivery waits for stock; it does not hang without a word.'),
         ('x', 'Direct from the vendor: product TEST UAT WMS Pump with route Dropship, order for 2. Confirm order and request, validate the transfer.', 'Orders, Purchase Orders, Transfer', 'Request with Deliver To Dropship. Transfer DS/... from Vendors to Partners/Customers. Our stock never changes; the order shows 2 delivered.'),
     ],
     ['Transfer', 'Stock Moves', 'Inventory Sub - what is replenished on order is ordered (automation)', 'Inventory - Less is needed of what was ordered (automation)', 'Inventory - Replenish on order: the demand changed (automation)', 'Inventory - What was ordered or assigned does not come (automation)', 'Inventory - Delivered quantity to Sales (automation)', 'Inventory - Received quantity to Purchase (automation)'],
     'addons/sale_stock/models/sale_order_line.py:390-429 (more or less is procured again); purchase_stock/models/stock_rule.py:70-80 (no vendor: taken from stock), :138-160 (the open request follows); purchase_order.py:188-226 (cancelled purchase); stock_dropshipping; run history 24 Dec 15:19:09 to 15:23:02 (runs 6b2cc76dfde3866cd8563c5a and three more), done again from 15:25')

flow('WMS-16', 'Three steps in and three steps out', 'Warehouse worker, Inventory Administrator',
     'A larger warehouse receives, checks and stores, and picks, packs and ships, and each step hands over to the next by itself.', 'main',
     ['Warehouse Branch in 2 steps in, 1 step out; Bracket in UWB/Stock (WMS-14)'],
     [
         ('n', 'Change the Branch to Receive, Quality Control, then Store (3 steps) and Pick, Pack, then Deliver (3 steps).', 'Warehouses', 'Quality Control, Packing Zone and Output are active, and the types Quality Control, Pick and Pack. The routes are named after the steps. Receipts go to UWB/Input, Delivery Orders leave from UWB/Output.'),
         ('a', 'Receive 20 Brackets at the Branch and validate each transfer that follows.', 'Transfer', 'Input, then Quality Control, then Stock: each next transfer is there and Ready after the one before. The product counts the 20 from Input on; a delivery can reserve them only once they are in UWB/Stock.'),
         ('n', 'Receive 10; the check finds 2 broken: send 8 on (No Backorder) and scrap 2 from UWB/Quality Control.', 'Transfer, Scrap', 'UWB/Stock +8, Scrap +2, nothing left in Quality Control.'),
         ('x', 'Sales order for 10 Brackets, Warehouse Branch. Confirm and work through it. Open the stock reference of the order and press Stock Moves.', 'Orders, Transfer, Stock References', 'First only the Pick is there (UWB/Stock to Packing Zone), Ready. Pack follows after the Pick, the Delivery after the Pack. At the end: customer 10, the order Fully Delivered. The stock reference lists the three operations.'),
         ('n', 'Order for 12; the picker finds 7: Create Backorder on the Pick. Finish both parts.', 'Orders, Transfer', 'Pack and Delivery go on with 7 while 5 are still to pick; the 5 follow in a chain of their own. In the end 12 are delivered.'),
         ('a', 'Order for 6: cancel it after the Pick.', 'Orders, Transfer', 'The open Pack is cancelled. The 6 lie in the Packing Zone and still count in On Hand. Bring them back to UWB/Stock with an internal transfer.'),
         ('n', '3 of the 10 come back: Create Return on that Delivery.', 'Transfer', 'They arrive at UWB/Input like any receipt and take the same steps to the shelf.'),
         ('n', 'Set the Branch back to 1 step in and 1 step out, with the zones empty. Receive 1 and deliver 1.', 'Warehouses, Transfer', 'The zones and types that are not needed are archived. The receipt goes straight to UWB/Stock, the delivery leaves from there.'),
     ],
     ['Warehouses', 'Transfer', 'Stock References', 'Stock References › Stock Moves (button)', 'Inventory - next step after validation (automation)', 'Inventory - warehouse steps (automation)', "Stock Moves: a move joins its document's stock reference (automation)", 'Inventory Sub - Cancel one transfer of a cancelled sales order (automation)', 'Next Transfers only when there are some (rule)'],
     'addons/stock/models/stock_warehouse.py:194-201, :863; stock_move.py:1228-1278 (push after validation); stock_rule.py:222-288 (next step, final place); stock_picking.py:1051 (next transfers); sale_stock/models/sale_order_line.py:410 (stock reference)')

flow('WMS-17', 'Pick several orders in one round: batches', 'Warehouse worker',
     'One person takes several deliveries in one round and closes them together, without holding up what is ready.', 'main',
     ['Bracket: 100 more received in Main first; no goods of product TEST UAT WMS Valve'],
     [
         ('n', 'Deliveries of 5, 10 and 15 Brackets, two confirmed, one Draft. New batch: type Main: Delivery Orders, Responsible Travis, Description TEST UAT WMS morning round. Choose the three in Transfers to Add. Confirm.', 'Batch Transfers', 'In Progress with 3 transfers. The Draft one is confirmed too. Each shows the batch (button Batch) and Responsible Travis. The batch has the earliest Scheduled Date of the three; its button Transfers lists them.'),
         ('r', 'Confirm an empty batch. Try to add a receipt to the batch of deliveries.', 'Batch Transfers', 'The empty one is refused with a reason. The receipt is not offered or is refused.'),
         ('a', 'Set the batch to tomorrow 09:00.', 'Batch Transfers', 'The three transfers and their operations take the date.'),
         ('n', 'Press Unreserve, then Check Availability on the batch.', 'Batch Transfers', 'First all three Waiting with 0 reserved, then all Ready with 30.'),
         ('a', 'Validate the delivery of 5 on its own.', 'Transfer', 'It leaves the batch. The batch stays In Progress with the other two.'),
         ('n', 'Press Put In Pack and Print Labels (Products, Operation Quantities, 4 x 12) on the batch.', 'Batch Transfers', 'One package holds the 25. Printed Documents has one file with 25 labels.'),
         ('n', 'Press Validate on the batch. Try to change or delete it.', 'Batch Transfers', 'Both transfers are Done, the batch is Done. Brackets 30 less in all. The batch is read-only and offers no Delete.'),
         ('n', 'Batch with a delivery of 6 Brackets (Ready) and one of 3 Valves (Waiting, nothing in stock). Press Validate.', 'Batch Transfers', 'As in Odoo: the 6 are delivered and the waiting delivery leaves the batch, still Waiting. (The app\'s text says the whole batch is refused: "Only Ready transfers can be validated".)'),
         ('n', 'Batch with deliveries of 6 and 6; of one only 4 are found. Validate the batch.', 'Batch Transfers, Transfer', 'The full one is Done, the other asks. After Create Backorder there the batch is Done; the backorder of 2 is not in it.'),
         ('n', 'Two Draft batches with two deliveries each: choose both, press Merge. Then try to merge a batch of receipts with one of deliveries.', 'Batch Transfers (several)', 'The older holds all four, the other is Cancelled and says where they went. Different operation types are refused.'),
         ('n', 'Press Cancel / Detach on it. Then choose two of the deliveries in the list of transfers and press Add to Batch without choosing one.', 'Batch Transfers, Transfer (several)', 'The batch is Cancelled; its deliveries keep their status and have no batch. Add to Batch makes a new batch In Progress with the two and says so.'),
     ],
     ['Batch Transfers', 'Transfer', 'Batch Transfers › Transfers (button)', 'Batch Transfers › Confirm (button)', 'Batch Transfers › Validate (button)', 'Batch Transfers › Check Availability (button)', 'Batch Transfers › Unreserve (button)', 'Batch Transfers › Put In Pack (button)', 'Batch Transfers › Print Labels (button)', 'Batch Transfers › Merge (button)', 'Batch Transfers › Cancel / Detach (button)', 'Transfer › Batch (button)', 'Transfer › Add to Batch (button)',
      "Inventory - a batch follows its transfers, a batch's Responsible / Scheduled Date goes to its transfers, transfers selected on a batch join it, A batch takes the earliest date of its transfers (automations)", 'draft batch membership only, preserve batch operation compatibility, a closed batch is fixed (rules)'],
     'addons/stock_picking_batch/models/stock_picking_batch.py:211-227, :229-232, :239-283 (validate: waiting transfers leave the batch), :326-350 (merge), :435-442; stock_picking.py:147-166 (validated alone leaves the batch), :185-190; wizard/stock_picking_to_batch.py')

flow('WMS-18', 'Waves, automatic batches and loading at the dock', 'Warehouse worker, Inventory Administrator',
     'Work is grouped by product or customer without typing, and each lorry has its dock and is not overloaded.', 'main',
     ['Bracket and Hinge free in Main', 'Places TEST UAT WMS Dock 1 and Dock 2 under UWA/Stock (made in step 5)', 'An existing vehicle to link to (TEST QA 1234), as it is'],
     [
         ('n', 'Two deliveries with Bracket 4 and Hinge 4 each, Ready. New batch: under Select Wave Operations choose the two Bracket lines, press Add to Wave. Then Validate the wave.', 'Batch Transfers', 'A wave with the 8 Brackets only; the Hinges stay on the two original deliveries. After Validate the Brackets are gone and the Hinges are still open.'),
         ('r', 'Press Add to Wave with nothing chosen. On the own type tick Automatic Batches without any Group by.', 'Batch Transfers, Operation Types', 'Both are refused with a reason.'),
         ('a', 'Own type Delivery Orders: Automatic Batches, Batch by Contact, Auto-confirm, Maximum transfers 2. Confirm three deliveries for the Customer and one for the Owner.', 'Operation Types, Transfer', 'By themselves: one batch with two deliveries of the Customer, a second with the third, one for the Owner, all In Progress.'),
         ('a', 'Change to Wave by Product and confirm two deliveries with Bracket and Hinge.', 'Operation Types, Transfer', 'One wave with the Bracket lines of both, one wave with the Hinge lines.'),
         ('n', 'Dispatch Management with Docks Dock 1 and Dock 2. Batch of two deliveries: Dock 1, Vehicle TEST QA 1234. Look at Batches by Dock, Batches by Vehicle, Dock Dispatching and Dispatch Calendar.', 'Operation Types, Batch Transfers', 'Vehicle Category and Driver fill in from the vehicle. Weight and Volume add up the goods; with a limit on the category Weight Used shows the share. The deliveries leave from Dock 1. The batch is in the four views.'),
         ('n', 'Empty the Dock; Cancel / Detach; put the own type back as it was.', 'Batch Transfers, Operation Types', 'The deliveries leave from UWA/Stock again and stay open. New deliveries get no batch.'),
     ],
     ['Batch Transfers', 'Operation Types', 'Batch Transfers › Add to Wave (button)', 'Inventory - automatic batches and waves (automation)', 'Inventory - a batch gets a vehicle: its category and driver (automation)', 'Inventory - the dock of a batch changes: all its transfers (automation)', 'Inventory - dock of the batch on one transfer (automation)', 'automatic batches need a Group by, Dispatch Management, Weight used against the capacity (rules)'],
     'addons/stock_picking_batch/models/stock_move_line.py:31-95 (wave), stock_picking.py:79-86, :197-247 (automatic batches); stock_fleet/models/stock_picking_batch.py:46-104 (dock, vehicle, load); BUSINESS-RULES.md D5-04')

flow('WMS-19', 'Goods arrive that customers are waiting for: allocation', 'Warehouse worker',
     'When goods arrive the right customers get them, and somebody can decide who.', 'main',
     ['Product TEST UAT WMS Valve, nothing in stock (made in step 1)'],
     [
         ('n', 'Deliveries V1 (6) and V2 (10) to the Customer, confirmed. Receipt of 12, confirmed. Press Allocation on the receipt.', 'Transfer > Allocation', 'V1 and V2 are Waiting. The list shows both operations: From This Receipt 6 for V1 and 6 of 10 for V2.'),
         ('n', 'V2 is more important: open its operation in the list and press Assign.', 'Stock Moves > Assign', 'V2 waits for this receipt with 10; V1 can get only 2 of it.'),
         ('n', 'Press Unassign on V2.', 'Stock Moves > Unassign', 'V2 takes from the free stock again; the list is as in step 1.'),
         ('n', 'Press Assign All, then Validate the receipt.', 'Transfer', 'V1 Ready with 6, V2 with 6 of 10 reserved. Nothing of the 12 is free for a third delivery.'),
         ('a', 'Tick Show Allocation on the own type Receipts. Receive 4 more and Validate. Assign them to V2.', 'Operation Types, Transfer', 'The allocation of the receipt is listed without pressing the button. V2 has 10 of 10.'),
         ('n', 'Two receipts of 3 in one batch, and a delivery of 6 that waits: press Allocation and Assign All on the batch, Validate the batch.', 'Batch Transfers', 'The delivery is listed with 6 from the two receipts and is Ready after Validate.'),
         ('r', 'Open an operation that is Done or Cancelled.', 'Stock Moves', 'Neither Assign nor Unassign is offered.'),
     ],
     ['Transfer', 'Stock Moves', 'Batch Transfers', 'Transfer › Allocation (button)', 'Transfer › Assign All (button)', 'Stock Moves › Assign (button)', 'Stock Moves › Unassign (button)', 'Batch Transfers › Allocation (button)', 'Batch Transfers › Assign All (button)', 'Inventory Sub - allocation of a receipt (automation)', 'Allocation only on receipts and internal transfers (rule)'],
     'addons/stock/report/report_stock_reception.py:60-130 (who waits), :218-300 (assign, unassign); stock/models/stock_picking.py:1083, :1483-1497 (shown after validation); TEST-RUN-2026-12.md P4-5')

flow('WMS-20', 'What the stock is worth: standard, average, first in first out', 'Inventory Administrator, Accountant',
     'The value of the stock is right after every purchase, sale, return, count and price change, in all three ways of costing.', 'main',
     ['Categories TEST UAT WMS Average (Average Cost) and TEST UAT WMS FIFO (First In First Out), both Periodic, and products Average Bolt and FIFO Bolt (made in step 1). Prices are before tax, in RM'],
     [
         ('x', 'Buy Average Bolt from the Supplier and receive it: 10 at 10.00, then 10 at 14.00.', 'Purchase Orders, Transfer, Stock Moves > Valuation', 'Receipts worth 100.00 and 140.00. Cost 10.00, then 12.00. 20 in stock = 240.00.'),
         ('x', 'The bill of the second order says 16.00: Create Bill, change the price, confirm the bill.', 'Purchase Orders, Invoices', 'That receipt is now worth 160.00, the cost is 13.00, the stock 260.00.'),
         ('n', 'Deliver 5.', 'Transfer', 'Value -65.00. Cost stays 13.00; 15 = 195.00.'),
         ('n', 'The customer returns 2; then count 16 instead of 17; then scrap 1.', 'Transfer, Stock, Scrap', '+26.00 (17 = 221.00), -13.00 (16 = 208.00), -13.00 (15 = 195.00). Cost stays 13.00.'),
         ('x', 'Buy FIFO Bolt and receive it: 10 at 10.00, then 10 at 20.00.', 'Purchase Orders, Transfer', 'Cost 10.00, then 15.00. 20 = 300.00.'),
         ('n', 'Deliver 12.', 'Transfer', 'Value -140.00 (10 at 10.00 and 2 at 20.00). 8 = 160.00, cost 20.00.'),
         ('n', '3 of the 12 come back; then deliver 8.', 'Transfer', 'Return +35.00 (3 x 11.67): 11 = 195.00, cost 17.73. Delivery -160.00 (the 8 bought at 20.00 are the oldest): 3 = 35.00, cost 11.67.'),
         ('n', 'Standard cost: change the cost of Bracket from 8.00 to 9.00.', 'Products', 'The stock is worth On Hand x 9.00. A line under Valuation Adjustments shows On Hand x 1.00. Older movements keep 8.00.'),
         ('n', 'Goods of somebody else: receive 10 Brackets with Assign Owner TEST UAT WMS Owner. Give them back to the owner at the end.', 'Transfer, Stock', 'An own stock line with this owner and value 0.00. Total Value of Bracket does not change; the operation has no value.'),
         ('n', 'Add it up for Bracket, Average Bolt and FIFO Bolt.', 'Stock Moves > Valuation, Stock, Products', 'For each product three figures agree: the movements plus the adjustments, the Value of the stock lines, the Total Value on the product.'),
     ],
     ['Stock Moves', 'Stock', 'Products', 'Invoicing - A done stock move gets its value (automation)', 'Invoicing - A receipt updates the average cost (automation)', 'Invoicing - A FIFO move gets its value and sets the cost (automation)', 'Inventory Sub - The value of a receipt changes (automation)', 'Inventory Sub - the transfer owner goes onto its lines and moves (automation)'],
     'addons/stock_account/models/stock_move.py:307-372, :546-571; product.py:516-556 (average), :602-696 (first in first out), :698-753; purchase_stock/models/stock_move.py:181-225 (the bill\'s price wins); stock_move_line.py:38-45 (goods of an owner have no value); worksheets/41-fifo-perpetual.md §1')

flow('WMS-21', 'Freight and duty on top of the purchase price: landed costs', 'Accountant, Inventory Administrator',
     'What it cost to bring the goods in is part of their value, shared out fairly and to the last sen.', 'main',
     ['Products made in step 1: Lamp (Average, 2 kg, 0.02 m3), Cable (FIFO, 0.5 kg, 0.01 m3), Perpetual Bolt (category Average Cost and Perpetual, expense account 610200, 2 kg, 0.05 m3), all TEST UAT WMS; Bracket (standard)', 'Services ticked as landed cost: Freight (By Quantity), Duty (By Current Cost), Handling (Equal), Storage (By Weight), Insurance (By Volume)'],
     [
         ('x', 'Buy from the Supplier and receive in one transfer: Lamp 10 at 14.00, Cable 30 at 2.00, Perpetual Bolt 10 at 12.00, Bracket 5.', 'Purchase Orders, Transfer', 'Values 140.00, 60.00, 120.00; Bracket at its standard cost.'),
         ('n', 'New landed cost on this receipt: Freight 50.00, Duty 32.00, Handling 10.00, Storage 11.00, Insurance 20.00.', 'Landed Costs > New', 'Draft, journal Inventory Valuation, Total 123.00. Description, split method and account come from the service.'),
         ('n', 'Press Compute.', 'Landed Costs > Valuation Adjustments', 'Freight 10.00 / 30.00 / 10.00, Duty 14.00 / 6.00 / 12.00, Handling 3.33 / 3.33 / 3.34 (exactly 10.00), Storage 4.00 / 3.00 / 4.00, Insurance 4.00 / 6.00 / 10.00 for Lamp / Cable / Perpetual Bolt. No share for Bracket.'),
         ('r', 'Change one share by hand by 1.00 and press Validate; then Compute again.', 'Landed Costs', 'Refused: costs and shares do not match. Compute restores the shares.'),
         ('n', 'Press Validate.', 'Landed Costs', 'Posted and read-only, no Cancel. Lamp 175.33 (cost 17.53), Cable 108.33 (cost 3.61), Perpetual Bolt 159.34 (cost 15.93), Bracket unchanged. The movements list their Landed Costs.'),
         ('a', 'Open the Journal Entry.', 'Landed Costs, Invoices', 'One posted entry for the Perpetual Bolt only: 39.34 debit on the stock valuation account, 39.34 credit on the accounts of the five costs.'),
         ('n', 'Deliver 4 Lamps. A late freight bill of 20.00 for the Lamps only (Apply On): second landed cost, Validate.', 'Transfer, Landed Costs', 'Delivery -70.13. Afterwards cost 19.53 and the 6 left are worth 117.20; what belongs to the 4 sold is not put on the 6.'),
         ('n', 'The first freight was wrong: landed cost with Freight -50.00 on the same receipt, Validate.', 'Landed Costs', 'The receipt is worth Lamp 185.33, Cable 78.33, Perpetual Bolt 149.34. A second entry takes 10.00 back.'),
         ('r', 'Validate a landed cost without a transfer; one on a receipt with Bracket only. Press Cancel on a draft.', 'Landed Costs', 'Refused: say which transfers; and only goods at average cost or first in first out can take landed costs. The draft becomes Cancelled and read-only.'),
         ('x', 'Put a line Freight 25.00 (a landed cost) on the vendor bill of this order, confirm it and make the landed cost from the bill. Cancel that landed cost.', 'Invoices', 'A Draft landed cost with this receipt, Freight 25.00 and the Vendor Bill filled in.'),
     ],
     ['Landed Costs', 'Landed Cost Lines', 'Landed Cost Adjustments', 'Landed Costs › Compute (button)', 'Landed Costs › Validate (button)', 'Landed Costs › Cancel (button)', 'Inventory Sub - Share one additional cost out (automation)', 'Inventory Sub - Add a landed cost to a movement (automation)', 'Inventory Sub - The value of a delivery changes (automation)', 'a posted or cancelled landed cost is closed for editing (rules)'],
     'addons/stock_landed_costs/models/stock_landed_cost.py:96-101, :103-156, :157-180 (average and FIFO only), :182-245 (split and rounding), :250-279 (checks), :347-390 (entry); models/stock_move.py; stock_account/models/product.py:516-556')

flow('WMS-22', 'Labels and the barcode station', 'Warehouse worker',
     'Goods are found, moved and labelled with a scanner, and a wrong scan never changes stock.', 'main',
     ['Bracket with a barcode, Shelf A with barcode UWA-A (WMS-01), Paint with two lots', 'Codes are typed into the scan box; no camera and no paper is used'],
     [
         ('n', 'Receipt of Bracket 6 and Paint 10 (two lots of 5), Ready. Print Labels: Products, Operation Quantities, 4 x 12 with price. Then Lots/Serial Numbers: One per lot/SN and One per unit. Open the files.', 'Transfer > Print Labels', 'Files in Printed Documents: 16 product labels with name, barcode and price (Bracket 15.00); 2 lot labels; 10 lot labels. The numbers and codes agree with the transfer.'),
         ('n', 'New label print by hand: Bracket, Custom, Copies 3, 2 x 7 with price; press Print again; then format ZPL Labels.', 'Label Prints, Label Sheet Rows', 'Message: 3 labels. Label Sheet Rows shows them once, also after printing again. ZPL gives label code with name, price and barcode instead of a file.'),
         ('a', 'On the own type Receipts tick Product Labels and Lot and Serial Labels, Validate the receipt.', 'Operation Types, Transfer', 'Both files are attached by themselves at Done. Nothing goes to a printer.'),
         ('n', 'New station TEST UAT WMS station for Warehouse Main.', 'Barcode', 'Only the operation types of Main are shown, each with the number of transfers to process that the Transfer list gives.'),
         ('n', 'Scan the reference of a Ready receipt of 6 Brackets; scan the barcode of Bracket three times; scan UWA-A.', 'Barcode', 'The receipt opens. Quantity 3 of 6; the destination is Shelf A. The transfer itself shows the same.'),
         ('r', 'Scan a code nobody has, then the barcode of a product that is not on this transfer (Allow Extra Products off).', 'Barcode', 'A clear message each time; no quantity and no line changes.'),
         ('n', 'Validate on the screen and make the backorder.', 'Barcode, Transfer', 'On Hand +3, backorder 3, as with the buttons on the transfer.'),
         ('n', 'Scan the barcode of the own type Delivery Orders, scan 2 Brackets, Validate.', 'Barcode', 'A new delivery is made and posted: On Hand -2.'),
         ('n', 'On the first screen scan a product, a lot, a package and the place UWA-A.', 'Barcode', 'Product, lot and package show their stock. For a place the screen promises its stock too; on 24 Dec it started a new internal transfer instead. What the screen says and what it does must be the same. Cancel a transfer that comes of it.'),
         ('r', 'Own type Delivery Orders: Require All Products to Be Packed, Require Product Scan, Allow Full Picking Validation off. Validate a delivery without packing or scanning. Put the options back.', 'Operation Types, Transfer', 'Refused with the reason until the goods are packed and scanned; then posted.'),
         ('n', 'Open an own batch of two deliveries on the station, scan its goods, Validate.', 'Barcode, Batch Transfers', 'Both deliveries are Done, each with its own quantity.'),
     ],
     ['Barcode', 'Label Prints', 'Label Sheet Rows', 'Operation Types', 'Transfer › Print Labels (button)', 'Label Prints › Print (button)', 'Inventory - print a label print (automation)', 'Inventory - print on validation (automation)', 'ZPL File shown when there is label code (rule)'],
     'addons/stock/wizard/product_label_layout.py, stock_lot_label_layout.py; models/stock_picking.py:2081-2150 (automatic printing). The barcode screen of Odoo is not in this source: checked against the help text on the screen and the options of the operation type')

flow('WMS-23', 'Month end: do the reports agree with the shelves?', 'Inventory Administrator',
     'The figures the manager reads are the figures of the stock records, today and on a date in the past.', 'reporting',
     ['The stock made by the flows before; one open receipt of 8 Brackets and one open delivery of 5 in Main (made in step 5)', 'Read only: other people work in the same app, so totals are compared within one minute and own figures by product and warehouse'],
     [
         ('n', 'Press Refresh on Inventory at Date, leave the date empty.', 'Inventory at Date', 'For every own product: Main + Branch = On Hand on the product = the sum of its stock lines.'),
         ('n', 'Choose the day before the first receipt of this run; then today.', 'Inventory at Date', 'Own products are 0 or missing on that day and as in step 1 today.'),
         ('n', 'Compare the table by location with the list of stock lines of Main.', 'Inventory at Date, Stock > On Hand', 'The same quantity for each product on each shelf.'),
         ('n', 'Add up the rows On Hand of three own products.', 'Stock Ledger', 'The sum per product equals On Hand; each done detailed line inside Main has its rows once. Goods in transit are not counted.'),
         ('n', 'Open receipt of 8 and delivery of 5 Brackets, one Draft delivery of 7. Refresh the Forecast.', 'Forecast', 'Main: Incoming 8, Outgoing -5, Forecast = On Hand + 3 = Forecasted on the product. By date they stand on their days. The Draft is left out.'),
         ('n', 'Compare the cards Waiting, Ready, Late and Draft, the filters and New Transfer.', 'Inventory Operations Dashboard > Operations', 'Each card equals the number of records in the view of the same name. Filtered on an own operation type only own transfers show. New Transfer opens the empty form.'),
         ('n', 'Compare Done, Waiting, Late, Open Backorders and Transfers by Status; then Stock Metrics.', 'Inventory Operations Dashboard > Efficiency, Stock Metrics', 'The statuses add up to all transfers. Open Backorders, Counts Due, Reserved Stock Lines, Stock Balance Lines and To Replenish equal their views. (On 24 Dec the card Stock Balance Lines said 1,012 and the list below it 1,019.)'),
         ('n', 'Compare the tabs Stock, Moves and Returns, filtered on own products where possible.', 'Inventory Reporting Dashboard', 'Stock Lines, Lots, Packages, Completed Lines, Adjustment Lines, Return Transfers and Completed Returns equal the records. On Hand by Product / Location equals step 3.'),
         ('n', 'Start from the product Bracket: find its stock, its movements, its rules and its forecast.', 'Products, Product Variants', 'A person gets from the product to each of them without typing its name again (Odoo has a button for each on the product).'),
         ('n', 'Read how old the figures may be: the text on both pages and the real runs of the stock report.', 'Inventory at Date, Forecast, run history', 'Text and schedule agree. (The pages say every 15 minutes; on 24 Dec the run history shows one run an hour.)'),
     ],
     ['Stock Ledger', 'Stock', 'Transfer', 'Inventory Operations Dashboard', 'Inventory Reporting Dashboard', 'Inventory at Date', 'Forecast', 'Inventory - refresh the stock report now (automation)', 'Inventory - stock report sync (automation)', 'the ledger is written by the system (rule)'],
     'addons/stock/models/product.py (_compute_quantities_dict: on hand, incoming, outgoing, forecast), wizard/stock_quantity_history.py, report/stock_forecasted.py; the texts on the two pages')

flow('WMS-24', 'Close a warehouse: archive and bring back', 'Inventory Administrator',
     'What is not used any more disappears from the lists without losing stock or history, and can be brought back.', 'setup',
     ['All set-up records of the earlier flows; run last'],
     [
         ('r', 'Archive Shelf A, which holds goods. Archive UWA/Stock.', 'Locations > Archive', 'Both refused and the place is named: it still holds products; it is the stock place of a warehouse.'),
         ('r', 'Archive Main while transfers are open and goods are in it.', 'Warehouses > Archive', 'Refused, saying what is still open.'),
         ('n', 'Empty Bin 2 and archive it. Look for it on a new transfer. Unarchive it.', 'Locations', 'Not offered while archived; the view Archived lists it. Afterwards it is back with its path and storage category.'),
         ('r', 'Archive the own type Delivery Orders. Then make a type TEST UAT WMS Counter sales, archive it, unarchive it.', 'Operation Types', 'The first is refused: an active stock rule uses it. The second goes and comes back.'),
         ('n', 'Archive the putaway rule of Bracket and receive 1; unarchive it and receive 1.', 'Putaway Rules, Transfer', 'The first stays on UWA/Stock, the second goes to Shelf A.'),
         ('n', 'Archive the rule for Screw at Shelf A, then unarchive it. Archive the stock rule of the own route and press Order; unarchive it.', 'Reordering Rules, Stock Rules', 'An archived reordering rule is not in the lists. Without its stock rule Order makes nothing and says that no rule was found. Afterwards it orders again.'),
         ('n', 'Archive and unarchive the route "TEST UAT WMS Main: Deliver in 1 step (ship)".', 'Routes, Stock Rules', 'Its rules go with it. Back again only the rule Stock to Customers is active, not the rules of two and three steps.'),
         ('a', 'Untick Buy to Resupply on Main and press Order on a rule that buys; tick it again.', 'Warehouses, Reordering Rules', 'Without it no request is made and the rule says why. With it the rule buys again.'),
         ('n', 'Close the Branch: bring its goods to Main, no open transfers, Archive. Look for it on a new sales order. Unarchive it, then archive it for good.', 'Warehouses', 'Its places, types, routes and rules go with it and it is not offered any more. Unarchive brings back the ones that were active before, no more.'),
         ('n', 'Clean up: cancel open own transfers and batches, archive own reordering rules.', 'Transfer, Batch Transfers, Reordering Rules', 'No own transfer is open and no own rule can order by itself at 05:30.'),
     ],
     ['Warehouses', 'Locations', 'Operation Types', 'Routes', 'Stock Rules', 'Putaway Rules', 'Reordering Rules',
      'Warehouses › Archive (button)', 'Warehouses › Unarchive (button)', 'Locations › Archive (button)', 'Locations › Unarchive (button)', 'Operation Types › Archive (button)', 'Operation Types › Unarchive (button)', 'Routes › Archive (button)', 'Routes › Unarchive (button)', 'Putaway Rules › Archive (button)', 'Putaway Rules › Unarchive (button)', 'Reordering Rules › Archive (button)', 'Reordering Rules › Unarchive (button)', 'Stock Rules › Archive (button)', 'Stock Rules › Unarchive (button)',
      "Inventory - Buy to Resupply switches the warehouse's Buy rule (automation)", 'Stock Rules: a change has the reordering rules look for their stock rule again (automation)'],
     'addons/stock/models/stock_location.py:240-262 (place with goods or used by a warehouse), :571-577 (a route takes its rules along, only to active places); stock_warehouse.py:236-290; BUSINESS-RULES.md N44, DEL-02')

NOT = [
    ('Reordering Rules › Order, the older button 6ac5be1d5e337edf2bf1f756', 'No view shows it, so nobody can press it. The visible button Order is pressed in WMS-13; it runs the same workflow for each rule.'),
    ('Schedules: daily reservation 06:00, daily replenishment 05:30, lot expiry alerts 06:15, Scheduled Date labels 00:05, old stock lines added up 02:45, stock report every hour', 'Schedules may not be run by hand. Their runs from 20 to 24 Dec were read in the history: all done. What they do on own records overnight is looked at in the morning.'),
    ('Inventory - A delivery that is done is emailed to the customer', 'It would send a message out. Email Confirmation is off on the company; own contacts have no address.'),
    ('Generate Shipping Labels, price and labels of a real carrier; Delivery Methods and Delivery Price Rules in depth', 'Needs a carrier account; the worksheets belong to the module sales. Fixed price and tracking link are proven in WMS-04.'),
    ('Printing on paper, Auto Print Packages, camera scanning', 'Out of scope or not possible in this browser. The files and label codes are opened and compared.'),
    ('Kits, components, by-products, unbuild and repair movements (Manufacturing ..., Repair Sub ..., Unbuild Orders Sub ... on Stock Moves), Manufacture to Resupply, landed costs on manufacturing orders, Print Labels of a manufacturing order', 'Owned by the modules mrp and service.'),
    ('POS deliveries (WF_POS_Transfer_..., POS Sub - A till delivery or return is validated at once)', 'Owned by the module pos.'),
    ('Sales - Delivery Status and Stock availability on quotations; Purchase - Receipt Status and Arrival', 'Owned by sales and purchase; only the quantities they get from a transfer are checked here (WMS-15, WMS-16).'),
    ('Perpetual valuation on customer invoices and vendor bills, the loss account of a location, the stock closing entry, Valuation Adjustments as a worksheet', 'Owned by finance. Here only the entry of a landed cost is checked (WMS-21).'),
    ('Rights of the roles Inventory User and Inventory Administrator, menu, language', 'Owned by master; Select Role may not be used.'),
    ('Package Use Reusable Box (Totes), Automatic Move without a step, Push Applicability, Pull & Push rules', 'Rare settings without an example in this company; left out to keep the set workable.'),
    ('Transfers with more than 200 detailed lines', 'The steps read the first and the last 100 records; 120 lines are tested in WMS-10. More would need a very large test load in the shared app.'),
    ('Import and export of stock', 'Not allowed in this test; Import is off on moves, detailed lines and package history.'),
]

if __name__ == '__main__':
    out = {'module': 'wms', 'flows': F, 'not_covered': [{'item': a, 'why': b} for a, b in NOT]}
    R = os.path.dirname(os.path.abspath(__file__))
    json.dump(out, open(f'{R}/flows/wms.json', 'w'), ensure_ascii=False, indent=1)
    n = sum(len(f['steps']) for f in F)
    print(len(F), 'flows,', n, 'steps')
    for f in F:
        print(f['id'], f['kind'], len(f['steps']), f['name'])
