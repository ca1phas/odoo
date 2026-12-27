# Missing and different, by topic

[Back to the overview](README.md). 765 items in 104 topics. The recommendations are proposals of the Inventory session, except where it says "decided".

## Importance 1: quantities, dates or documents, or a daily job that cannot be done

### <a id="chains"></a>A route of several steps made by hand

Do, part 3A. 4 items: 4 different. Odoo makes all transfers of the chain when the order is confirmed; EMS makes the next one when the goods of the one before have arrived. "Trigger Another Rule" ends too early. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-166](c-transfers.md#c-166) | Destination Moves `stock.move.move_dest_ids` | Transfers › Next Transfers | The chain is shown from transfer to transfer |
| [C-168](c-transfers.md#c-168) | Origin Moves `stock.move.move_orig_ids` | Transfers › Next Transfers | Kept, hidden on the move: the chain is shown from transfer to transfer |
| [C-177](c-transfers.md#c-177) | Supply Method `stock.move.procure_method` | Stock Moves | Kept, hidden: who made the move stands on the transfer |
| [I-136](i-routes-and-replenishment.md#i-136) | Pull rules: a chain of transfers for an order | Stock Rules | One step after the other: a hand-made route of several steps is not made at once, and Trigger Another Rule stops early |

### <a id="leadtimes"></a>Days to Purchase, Security Lead Time for Sales

Do, part 3A. 4 items: 1 different, 3 missing. Two settings that move the dates of purchases and deliveries. Two new fields on Companies, a worksheet of Casimir, asked on 28 Dec: they are added when he says yes.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-051](a-menus-and-settings.md#a-051) | `days_to_purchase` | Companies | Days that a buyer needs to confirm an order; Odoo adds them to the lead time of a purchase |
| [A-073](a-menus-and-settings.md#a-073) | Margin of error for dates promised to customers. Products will be scheduled for procurement and delivery that many days earlier than the actual … `security_lead` | Companies | Deliveries are planned some days before the promised date |
| [A-083](a-menus-and-settings.md#a-083) | Margin of error for dates promised to customers. Products will be scheduled for procurement and delivery that many days earlier than the actual … `use_security_lead` | Companies | Deliveries are planned some days before the promised date |
| [I-143](i-routes-and-replenishment.md#i-143) | Lead days: vendor, manufacturing, rules, days to purchase, horizon | Reordering Rules | Vendor, manufacturing, rules and horizon; the settings Days to Purchase and Security Lead Time are missing |

### <a id="kitroute"></a>A kit on an order line with a route of its own

Do, part 3A. 1 item: 1 different. Belongs to the chain above: the parts are delivered the normal way instead of by that route.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [I-138](i-routes-and-replenishment.md#i-138) | The parts of a kit follow the route of the order line | Order Lines › Route | A kit line with a route of its own is delivered the normal way |

### <a id="autoorder"></a>Reordering rules on Auto order at once

Do, part 3A. 1 item: 1 different. Odoo orders the moment a confirmed transfer takes the stock below the minimum; EMS does so only for goods that are manufactured, everything else is ordered the next morning at 05:30.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-285](c-transfers.md#c-285) | Rules on Auto order at once when a transfer is confirmed that takes the stock below the minimum | Reordering Rules › Trigger | Only rules that manufacture are asked, one minute later; the others order the next morning at 05:30 |

### <a id="expiryfree"></a>Expired lots count as free

Do, part 3A. 1 item: 1 different. Free To Use and Forecasted still count lots past their removal date. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-107](f-products-and-forecast.md#f-107) | Expired lots do not count as free to use or forecasted | Products › Forecasted; Stock › Free To Use | Lots past their removal date are counted; Odoo takes them out of both numbers |

### <a id="opdates"></a>Dates of the operations of one transfer

Do, part 3A. 1 item: 1 different. The date of the transfer is written over the earlier ones. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-304](c-transfers.md#c-304) | Each operation of a transfer keeps its own date | Stock Moves › Scheduled Date | When the lead times differ, the date of the transfer is written over the earlier ones a few seconds later |

### <a id="whrule"></a>Archive of a warehouse leaves one rule on

Do, part 3A. 1 item: 1 different. Only a wrong display: nothing uses the rule. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-174](h-places-and-packages.md#h-174) | Archiving a warehouse archives its resupply route with all its rules | Warehouses › Archive | The rule with which another warehouse supplies it still shows as active; nothing uses it |

### <a id="lock"></a>Lock / Unlock of a done transfer

Do, part 3A. 1 item: 1 missing. A wrong quantity of a done transfer cannot be corrected on the transfer itself. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [N-062](n-prints-and-rights.md#n-062) | Lock/Unlock `action_toggle_is_locked` | Transfers | Quantities of a done transfer cannot be corrected |

### <a id="limits"></a>200 numbers, 200 label lines, 100 transfers in one batch

Do, part 4. 3 items: 3 different. Odoo has no such limits. Decided on 27 Dec: 1,000 numbers, 1,000 label lines, 300 transfers.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-274](c-transfers.md#c-274) | Labels for any number of products, lots or packages | Label Prints; Transfers › Print Labels | At most 200 lines in one print |
| [C-279](c-transfers.md#c-279) | Any number of lots or serial numbers in one go | Stock Moves › Generate Serials / Lots | At most 200 at a time |
| [D-079](d-batches-and-waves.md#d-079) | Any number of transfers in one batch | Batch Transfers › Validate | At most 100 transfers in one batch |

### <a id="courier"></a>Connection to couriers: price, shipment, label, tracking, return, cancel

Do, part 5. 23 items: 23 missing. Decided on 27 Dec, Delyva first.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-042](a-menus-and-settings.md#a-042) | `compute_shipping_costs_dhl` |   | Connector asked for |
| [A-044](a-menus-and-settings.md#a-044) | `compute_shipping_costs_envia.module_delivery_envia` |   | The documentation says it works everywhere; whether it has Malaysian couriers was not looked up |
| [A-045](a-menus-and-settings.md#a-045) | `compute_shipping_costs_fedex` |   | Connector asked for |
| [A-049](a-menus-and-settings.md#a-049) | `compute_shipping_costs_ups` |   | Connector asked for |
| [C-068](c-transfers.md#c-068) | Cancel `stock.picking.cancel_shipment` | Transfers | Needs a courier connection |
| [C-072](c-transfers.md#c-072) | Print Return Label `stock.picking.print_return_label` | Transfers | Needs a courier connection |
| [C-073](c-transfers.md#c-073) | Send to Shipper `stock.picking.send_to_shipper` | Transfers | Needs a courier connection |
| [H-107](h-places-and-packages.md#h-107) | Carrier `stock.package.type.package_carrier_type` | Package Types | Needs a courier connection |
| [H-113](h-places-and-packages.md#h-113) | Carrier Code `stock.package.type.shipper_package_code` | Package Types | Needs a courier connection |
| [J-009](j-delivery-methods.md#j-009) | Get rate `choose.delivery.carrier.update_price` | Orders › Add Shipping | Asks a courier for its price |
| [J-011](j-delivery-methods.md#j-011) | No debug `delivery.carrier.toggle_debug` | Delivery Methods | Log of a courier connection |
| [J-012](j-delivery-methods.md#j-012) | Production Environment `delivery.carrier.toggle_prod_environment` | Delivery Methods | Test and production of a courier connection |
| [J-032](j-delivery-methods.md#j-032) | Integration Level `delivery.carrier.integration_level` | Delivery Methods | Needs a courier connection |
| [J-044](j-delivery-methods.md#j-044) | Insurance Percentage `delivery.carrier.shipping_insurance` | Delivery Methods | Needs a courier connection |
| [J-065](j-delivery-methods.md#j-065) | CHECK(shipping_insurance >= 0 AND shipping_insurance &lt;= 100) \| The shipping insurance must be a percentage between 0 and 100. | Delivery Methods | Insurance, only for couriers |
| [J-077](j-delivery-methods.md#j-077) | The package cannot be created because the total weight of the products in the picking is 0.0 %s | Orders › Add Shipping | A parcel without a weight; only couriers ask for it |
| [J-078](j-delivery-methods.md#j-078) | The package cannot be created because the total weight of the products in the picking is 0.0 %s | Transfers | A parcel without a weight; only couriers ask for it |
| [P-013](p-paid-parts.md#p-013) | Account, service, package type, weight unit, label size of each courier | Delivery Methods | Needs a courier connection |
| [P-020](p-paid-parts.md#p-020) | Cancel the shipment at the courier, send it again | Transfers | Needs a courier connection |
| [P-042](p-paid-parts.md#p-042) | Label of the courier as PDF or ZPL, one for each package | Transfers | Needs a courier connection |
| [P-062](p-paid-parts.md#p-062) | Price asked from the courier on the order (Get Rate) | Orders › Add Shipping | Fixed prices and own price rules only |
| [P-069](p-paid-parts.md#p-069) | Return label of the courier | Transfers | Needs a courier connection |
| [P-078](p-paid-parts.md#p-078) | Shipment sent to the courier at Validate; tracking number and label come back | Transfers | The tracking number is typed |

### <a id="sms"></a>Text message to the customer when a delivery is done

Do, part 6. 8 items: 8 missing. Decided on 27 Dec. In Malaysia an SMS with a link is blocked, so WhatsApp or e-mail is worth a look first.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-078](a-menus-and-settings.md#a-078) | `stock_text_confirmation.module_stock_sms` |   | Part of the text message at Validate |
| [A-079](a-menus-and-settings.md#a-079) | `stock_text_confirmation.stock_confirmation_type` |   | SMS or WhatsApp |
| [A-080](a-menus-and-settings.md#a-080) | `stock_text_confirmation.stock_text_confirmation` |   | Part of the text message at Validate |
| [C-001](c-transfers.md#c-001) | form of confirm.stock.sms `view_confirm_stock_sms` |   | Part of the text message at Validate |
| [C-034](c-transfers.md#c-034) | Disable SMS `confirm.stock.sms.dont_send_sms` |   | Part of the text message at Validate |
| [C-035](c-transfers.md#c-035) | Confirm `confirm.stock.sms.send_sms` |   | Part of the text message at Validate |
| [C-299](c-transfers.md#c-299) | A text message is sent at Validate |   | Part of the text message at Validate |
| [N-038](n-prints-and-rights.md#n-038) | SMS Template: stock manager CUD on stock picking templates `ir_rule_sms_template_stock_manager` |   | Part of the text message at Validate |

### <a id="barcodedb"></a>Barcode database: an unknown barcode becomes a product with name and picture

Do, part 6. 3 items: 3 missing. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-065](a-menus-and-settings.md#a-065) | `process_stock_barcodelookup.module_stock_barcode_barcodelookup` |   | Paid: fills a new product from an online barcode database |
| [P-009](p-paid-parts.md#p-009) | A new product from an unknown barcode, on a receipt | Barcode | The scan screen answers "Unknown barcode" |
| [P-019](p-paid-parts.md#p-019) | Barcode Lookup: name, price, picture, weight, category of a new product from its barcode | Products | Needs an account at barcodelookup.com |

### <a id="quality"></a>Quality: control points, checks, alerts

Do, part 7. 16 items: 16 missing. Decided on 27 Dec. A paid module of Odoo, all of it is missing.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-069](a-menus-and-settings.md#a-069) | `quality_control.module_quality_control` |   | Paid module of Odoo |
| [A-070](a-menus-and-settings.md#a-070) | `quality_control.module_quality_control_worksheet` |   | Paid module of Odoo |
| [P-006](p-paid-parts.md#p-006) | A check made by hand |   | Part of the paid module Quality |
| [P-008](p-paid-parts.md#p-008) | A message when a check fails |   | Part of the paid module Quality |
| [P-022](p-paid-parts.md#p-022) | Check: instructions |   | Part of the paid module Quality |
| [P-023](p-paid-parts.md#p-023) | Check: measure, passed or failed by a norm with a tolerance |   | Part of the paid module Quality |
| [P-024](p-paid-parts.md#p-024) | Check: pass or fail |   | Part of the paid module Quality |
| [P-025](p-paid-parts.md#p-025) | Check: take a picture |   | Part of the paid module Quality |
| [P-026](p-paid-parts.md#p-026) | Check: worksheet or spreadsheet from a template |   | Part of the paid module Quality |
| [P-027](p-paid-parts.md#p-027) | Checks come by themselves on receipts, transfers and deliveries; Validate waits for them |   | Part of the paid module Quality |
| [P-039](p-paid-parts.md#p-039) | Failure locations: the failed quantity goes to a place of its own |   | Part of the paid module Quality |
| [P-041](p-paid-parts.md#p-041) | How often: every time, at random, every so many days, weeks or months, on demand |   | Part of the paid module Quality |
| [P-047](p-paid-parts.md#p-047) | One check for the operation, for each product, or for each quantity (also only a part of it) |   | Part of the paid module Quality |
| [P-064](p-paid-parts.md#p-064) | Quality alerts from a transfer: board by stage, priority, root cause, corrective and preventive actions |   | Part of the paid module Quality |
| [P-065](p-paid-parts.md#p-065) | Quality control points: for products, categories and operation types, with a team and a person responsible |   | Part of the paid module Quality |
| [P-066](p-paid-parts.md#p-066) | Quality teams |   | Part of the paid module Quality |

### <a id="severalroutes"></a>Several routes on one order line

Do, part 3A, after the answer. 3 items: 3 different. Waits for Casimir's answer (asked in CLAIMS.md).

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [I-139](i-routes-and-replenishment.md#i-139) | The route with the lowest sequence wins, also against Dropship | Order Lines › Dropship | A line with Dropship ticked follows no other route |
| [L-046](l-sales-and-purchase.md#l-046) | Route `sale.order.route_ids` | Order Lines › Route | One route for each line; several at once wait for Casimir's answer |
| [L-049](l-sales-and-purchase.md#l-049) | Routes `sale.order.line.route_ids` | Order Lines › Route | One route for each line; several at once wait for Casimir's answer |

### <a id="multicompany"></a>Several companies in one app

Decided: stays different from Odoo. 56 items: 18 different, 38 missing. Decided on 28 Dec: one copy of the app for each company. A difference from Odoo on purpose: EMS does not support several companies in one app. Nobody is limited to the records of a company, and the workflows take the first company.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-156](c-transfers.md#c-156) | Company `stock.move.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [C-194](c-transfers.md#c-194) | Company `stock.move.line.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [C-227](c-transfers.md#c-227) | Company `stock.picking.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [C-305](c-transfers.md#c-305) | Goods between two companies are received by the other company | Transfers | One company |
| [C-355](c-transfers.md#c-355) | Changing the company of this record is forbidden at this point, you should rather archive it and create a new one. | Operation Types | EMS works for one company |
| [D-053](d-batches-and-waves.md#d-053) | Company `stock.picking.batch.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [D-084](d-batches-and-waves.md#d-084) | The selected operations should belong to a unique company. | Batch Transfers | EMS works for one company |
| [D-085](d-batches-and-waves.md#d-085) | The selected transfers should belong to a unique company. | Batch Transfers | EMS works for one company |
| [D-098](d-batches-and-waves.md#d-098) | The selected pickings should belong to an unique company. | Batch Transfers | EMS works for one company |
| [E-062](e-stock-and-counts.md#e-062) | Company `stock.quant.company` | Stock | EMS works for one company |
| [E-089](e-stock-and-counts.md#e-089) | Company `stock.quant.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [E-121](e-stock-and-counts.md#e-121) | Company `stock.scrap.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [F-111](f-products-and-forecast.md#f-111) | This product's company cannot be changed as long as there are stock moves of it belonging to another company. | Products | EMS works for one company |
| [F-112](f-products-and-forecast.md#f-112) | This product's company cannot be changed as long as there are quantities of it belonging to another company. | Products | EMS works for one company |
| [G-017](g-lots-and-expiry.md#g-017) | Company `stock.lot.group_by_Company` | Lots & Serial Numbers | EMS works for one company |
| [G-025](g-lots-and-expiry.md#g-025) | Company `stock.lot.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [G-050](g-lots-and-expiry.md#g-050) | You cannot change the company of a lot/serial number currently in a location belonging to another company. | Lots & Serial Numbers | EMS works for one company |
| [H-056](h-places-and-packages.md#h-056) | Company `stock.location.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [H-071](h-places-and-packages.md#h-071) | Company `stock.package.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [H-092](h-places-and-packages.md#h-092) | Company `stock.package.history.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [H-101](h-places-and-packages.md#h-101) | Company `stock.package.type.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [H-125](h-places-and-packages.md#h-125) | Company `stock.putaway.rule.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [H-134](h-places-and-packages.md#h-134) | Company `stock.storage.category.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [H-177](h-places-and-packages.md#h-177) | Changing the company of this record is forbidden at this point, you should rather archive it and create a new one. | Putaway Rules | EMS works for one company |
| [H-183](h-places-and-packages.md#h-183) | Changing the company of this record is forbidden at this point, you should rather archive it and create a new one. | Locations | EMS works for one company |
| [H-188](h-places-and-packages.md#h-188) | Rule %(rule)s belongs to %(rule_company)s while the route belongs to %(route_company)s. | Stock Rules | EMS works for one company |
| [H-208](h-places-and-packages.md#h-208) | Changing the company of this record is forbidden at this point, you should rather archive it and create a new one. | Warehouses | EMS works for one company |
| [I-078](i-routes-and-replenishment.md#i-078) | Company `stock.route.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [I-092](i-routes-and-replenishment.md#i-092) | Company `stock.rule.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [I-112](i-routes-and-replenishment.md#i-112) | Company `stock.warehouse.orderpoint.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [I-151](i-routes-and-replenishment.md#i-151) | Changing the company of this record is forbidden at this point, you should rather archive it and create a new one. | Reordering Rules | EMS works for one company |
| [I-155](i-routes-and-replenishment.md#i-155) | Rule %(rule)s belongs to %(rule_company)s while the route belongs to %(route_company)s. | Stock Rules | EMS works for one company |
| [J-025](j-delivery-methods.md#j-025) | Company `delivery.carrier.company_id` | Warehouses › Company; Operation Types › Company | The company is chosen on the warehouse and on the operation type; other Inventory records do not carry it |
| [K-045](k-valuation.md#k-045) | Company `stock.landed.cost.company_id` | Landed Costs | Kept, hidden |
| [L-068](l-sales-and-purchase.md#l-068) | You must have a warehouse for line using a delivery in different company. | Orders | EMS works for one company |
| [N-016](n-prints-and-rights.md#n-016) | Product Value multi-company `product_value_rule` | Roles | Nobody is limited to the records of one company |
| [N-017](n-prints-and-rights.md#n-017) | Stock Average Cost Report multi-company `stock_avco_report_rule` | Roles | Nobody is limited to the records of one company |
| [N-018](n-prints-and-rights.md#n-018) | stock_landed_cost multi-company `stock_landed_cost_rule` | Roles | Nobody is limited to the records of one company |
| [N-019](n-prints-and-rights.md#n-019) | stock_move_line multi-company `stock_move_line_rule` | Roles | Nobody is limited to the records of one company |
| [N-020](n-prints-and-rights.md#n-020) | stock_move multi-company `stock_move_rule` | Roles | Nobody is limited to the records of one company |
| [N-021](n-prints-and-rights.md#n-021) | stock_picking multi-company `stock_picking_rule` | Roles | Nobody is limited to the records of one company |
| [N-022](n-prints-and-rights.md#n-022) | Stock Operation Type multi-company `stock_picking_type_rule` | Roles | Nobody is limited to the records of one company |
| [N-023](n-prints-and-rights.md#n-023) | Stock Production Lot multi-company `stock_production_lot_rule` | Roles | Nobody is limited to the records of one company |
| [N-024](n-prints-and-rights.md#n-024) | Stock Operation Type multi-company `stock_putaway_rule_rule` | Roles | Nobody is limited to the records of one company |
| [N-025](n-prints-and-rights.md#n-025) | stock_warehouse.orderpoint multi-company `stock_warehouse_orderpoint_rule` | Roles | Nobody is limited to the records of one company |
| [N-026](n-prints-and-rights.md#n-026) | Delivery Carrier multi-company `delivery_carrier_comp_rule` | Roles | Nobody is limited to the records of one company |
| [N-027](n-prints-and-rights.md#n-027) | report_stock_quantity_flow multi-company `report_stock_quantity_flow_comp_rule` | Roles | Nobody is limited to the records of one company |
| [N-028](n-prints-and-rights.md#n-028) | Location multi-company `stock_location_comp_rule` | Roles | Nobody is limited to the records of one company |
| [N-029](n-prints-and-rights.md#n-029) | stock_package multi-company `stock_package_comp_rule` | Roles | Nobody is limited to the records of one company |
| [N-030](n-prints-and-rights.md#n-030) | stock.picking.batch multi-company `stock_picking_batch_multicompany_rule` | Roles | Nobody is limited to the records of one company |
| [N-031](n-prints-and-rights.md#n-031) | stock_quant multi-company `stock_quant_rule` | Roles | Nobody is limited to the records of one company |
| [N-032](n-prints-and-rights.md#n-032) | stock_route multi-company `stock_location_route_comp_rule` | Roles | Nobody is limited to the records of one company |
| [N-033](n-prints-and-rights.md#n-033) | product_pulled_flow multi-company `product_pulled_flow_comp_rule` | Roles | Nobody is limited to the records of one company |
| [N-034](n-prints-and-rights.md#n-034) | stock_scrap_company multi-company `stock_scrap_company_rule` | Roles | Nobody is limited to the records of one company |
| [N-035](n-prints-and-rights.md#n-035) | stock_storage_category multi-company `stock_storage_category_rule` | Roles | Nobody is limited to the records of one company |
| [N-036](n-prints-and-rights.md#n-036) | Warehouse multi-company `stock_warehouse_comp_rule` | Roles | Nobody is limited to the records of one company |

## Importance 2: the work takes longer, or information is missing

### <a id="smallchecks"></a>Warnings and refusals that are missing

Do, part 3A. 11 items: 3 different, 8 missing. For example: tracking switched on while there is stock without numbers, rules that lead in a circle, goods of two couriers in one package.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-345](c-transfers.md#c-345) | Warning: change source location: Updating the location of this transfer will result in unreservation of the currently assigned items. An attempt to reserve items at the new location will be … | Transfers › Source Location | No warning: the lines take the new place by themselves |
| [E-166](e-stock-and-counts.md#e-166) | Warning: | Stock › Count | No warning when a serial number that is counted stands in another place |
| [E-168](e-stock-and-counts.md#e-168) | You cannot delete a scrap which is done. | Scrap | A done scrap is locked five minutes after it is done; until then the menu still offers Delete |
| [F-116](f-products-and-forecast.md#f-116) | Warning!: You have product(s) in stock that have no lot/serial number. You can assign lot/serial numbers by doing an inventory adjustment. | Products › Tracking | No warning when tracking is switched on while there is stock without numbers |
| [F-117](f-products-and-forecast.md#f-117) | Invalid rule's configuration, the following rule causes an endless loop: %s | Stock Rules | No workflow and no rule looks for stock rules that lead in a circle (all of them were searched); what happens then was not tried |
| [G-051](g-lots-and-expiry.md#g-051) | You are not allowed to change the product linked to a serial or lot number if some stock moves have already been created with that number. This would lead to inconsistencies in your stock. | Lots & Serial Numbers › Product | Locked while there is stock of it; Odoo as soon as it was moved once |
| [H-178](h-places-and-packages.md#h-178) | Warning: Selected storage category does not exist in the 'store to' location or any of its sublocations | Putaway Rules | No warning when no location below has the storage category |
| [H-181](h-places-and-packages.md#h-181) | You cannot set a location as a scrap location when it is assigned as a destination location for a manufacturing type operation. | Locations › Location Type | A place where manufacturing puts its goods can be made a loss location |
| [J-066](j-delivery-methods.md#j-066) | Carrier %s cannot have the same tag in both Must Have Tags and Excluded Tags. | Delivery Methods | The same tag can stand under Must Have Tags and Excluded Tags |
| [J-080](j-delivery-methods.md#j-080) | You cannot pack products into the same package when they have different carriers (i.e. check that all of their transfers have a carrier assigned and are using the same carrier). | Batch Transfers › Put In Pack | Goods of two delivery methods can go into one package |
| [L-063](l-sales-and-purchase.md#l-063) | Warning!: This product has the "Buy" route checked but is not purchasable. | Products › Routes | No warning when the route Buy stands on a product that cannot be bought |

### <a id="contactplaces"></a>Places of a contact (Customer Location, Vendor Location)

Do, part 3A. 3 items: 3 missing. Goods for or from one contact can go to a place of their own, for example a consignment place. Two new fields on Contacts, a worksheet of Casimir, asked on 28 Dec: they are added when he says yes.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-297](c-transfers.md#c-297) | A new transfer takes the customer or vendor location of its contact | Transfers | Always the places of the operation type |
| [L-034](l-sales-and-purchase.md#l-034) | Customer Location `res.partner.property_stock_customer` | Contacts | Another place for the goods of one customer (Contacts is Casimir's) |
| [L-035](l-sales-and-purchase.md#l-035) | Vendor Location `res.partner.property_stock_supplier` | Contacts | Another place for the goods of one vendor (Contacts is Casimir's) |

### <a id="defaultwh"></a>The usual warehouse, for the company and for each person

Do, part 3A. 3 items: 1 different, 2 missing. EMS takes the warehouse that was made first; Odoo the first of the list, or the one chosen for the person.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-160](h-places-and-packages.md#h-160) | Sequence `stock.warehouse.sequence` | Warehouses | The first warehouse of the list is Odoo's usual one |
| [L-067](l-sales-and-purchase.md#l-067) | You must set a warehouse on your sale order to proceed. | Orders › Warehouse | An order without one takes the usual warehouse |
| [N-075](n-prints-and-rights.md#n-075) | Default Warehouse `res.users.property_warehouse_id` | Orders › Warehouse | A usual warehouse for every person |

### <a id="crossdock"></a>Operation type Cross Dock for each warehouse

Do, part 3A. 2 items: 1 different, 1 missing. Goods that go straight from the arrivals to the departures. Odoo makes this type for a warehouse that receives and delivers in several steps; in EMS it is added by hand. Goes well with the chain above.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-167](h-places-and-packages.md#h-167) | Cross Dock Type `stock.warehouse.xdock_type_id` | Operation Types | No operation type Cross Dock (Input straight to Output) is made for a warehouse that receives and delivers in several steps; one can be added by hand |
| [H-172](h-places-and-packages.md#h-172) | A warehouse makes its places, operation types, routes and rules | Warehouses | All of them except the operation type Cross Dock; those for manufacturing and repairs are made too |

### <a id="delayalert"></a>A chain of transfers: the deadline goes on, and a warning when an earlier transfer is late

Do, part 3A. 2 items: 1 different, 1 missing. The planner sees too late that goods for a delivery are late. A new date on the order goes to all its open transfers already; one that is typed on an operation stops at its own transfer.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-232](c-transfers.md#c-232) | JSON data for the popover widget `stock.picking.json_popover` | Transfers | The warning on a transfer when an earlier transfer of its chain comes too late |
| [C-277](c-transfers.md#c-277) | A new deadline goes on to the other transfers of the chain | Transfers › Deadline | A new date on the order goes to all its open transfers; a deadline typed on one operation goes to its own transfer only, not to the others of the chain |

### <a id="routeorder"></a>The order in which routes and rules are tried

Do, part 3A. 2 items: 2 missing. The field Sequence exists and is used, it is only hidden.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [I-085](i-routes-and-replenishment.md#i-085) | Sequence `stock.route.sequence` | Routes | Kept, hidden: the order in which routes are tried cannot be changed |
| [I-106](i-routes-and-replenishment.md#i-106) | Sequence `stock.rule.sequence` | Stock Rules | Kept, hidden: the order in which rules are tried cannot be changed |

### <a id="policytype"></a>Shipping Policy as the usual setting of an operation type

Do, part 3A. 1 item: 1 missing. As soon as possible, or all at once: set once for a type instead of on every order. In EMS it stands on the order and on the company.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [B-057](b-operation-types.md#b-057) | Move Type `stock.picking.type.move_type` | Operation Types | Shipping Policy as usual setting of an operation type (EMS: from the order or the company) |

### <a id="groupby"></a>Group the lists by a field

Do, part 3B. 69 items: 46 different, 23 missing. HAP can group a view by one field. Proposal: for the lists used most (Transfers, Stock, Moves History, Reordering Rules, Lots). The rest is on the Operation Deck.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [B-018](b-operation-types.md#b-018) | Type of Operation `stock.picking.type.groupby_code` | Operation Deck › Operations Types, Overview | Not offered in the list itself; the Operation Deck has groups for many lists |
| [B-019](b-operation-types.md#b-019) | Warehouse `stock.picking.type.groupby_warehouse_id` | Operation Deck › Operations Types, Overview | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-123](c-transfers.md#c-123) | Product `stock.move.by_product` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-124](c-transfers.md#c-124) | Creation Date `stock.move.groupby_create_date` | Stock Moves | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-125](c-transfers.md#c-125) | Scheduled Date `stock.move.groupby_date` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-126](c-transfers.md#c-126) | Destination Location `stock.move.groupby_dest_location_id` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-127](c-transfers.md#c-127) | Source Location `stock.move.groupby_location_id` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-128](c-transfers.md#c-128) | Picking `stock.move.groupby_picking_id` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-129](c-transfers.md#c-129) | Operation Type `stock.move.groupby_picking_type_id` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-130](c-transfers.md#c-130) | Status `stock.move.status` | Operation Deck › Moves Analysis | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-131](c-transfers.md#c-131) | Batch Transfer `stock.move.line.by_batch_id` | Stock Move Lines | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-132](c-transfers.md#c-132) | Carrier `stock.move.line.by_carrier` | Stock Move Lines | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-133](c-transfers.md#c-133) | Category `stock.move.line.by_category` | Stock Move Lines | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-134](c-transfers.md#c-134) | Date `stock.move.line.by_date` | Operation Deck › Moves History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-135](c-transfers.md#c-135) | Location `stock.move.line.by_location` | Operation Deck › Moves History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-136](c-transfers.md#c-136) | Transfers `stock.move.line.by_picking` | Operation Deck › Moves History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-137](c-transfers.md#c-137) | Status `stock.move.line.by_state` | Operation Deck › Moves History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-138](c-transfers.md#c-138) | Product `stock.move.line.groupby_product_id` | Operation Deck › Moves History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-139](c-transfers.md#c-139) | Batch Transfer `stock.picking.batch` | Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-140](c-transfers.md#c-140) | Scheduled Date `stock.picking.expected_date` | Operation Deck › Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-142](c-transfers.md#c-142) | Source Document `stock.picking.origin` | Operation Deck › Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-143](c-transfers.md#c-143) | Destination Country `stock.picking.partner_country` | Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-144](c-transfers.md#c-144) | Operation Type `stock.picking.picking_type` | Operation Deck › Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-145](c-transfers.md#c-145) | Status `stock.picking.status` | Operation Deck › Transfers; Transfers › Status Board | Not offered in the list itself; the Operation Deck has groups for many lists |
| [C-208](c-transfers.md#c-208) | Category `stock.move.line.product_category_name` | Stock Move Lines | Not offered in the list itself; the Operation Deck has groups for many lists |
| [D-039](d-batches-and-waves.md#d-039) | Operation Type `stock.picking.batch.group_by_picking_type_id` | Operation Deck › Batch Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [D-040](d-batches-and-waves.md#d-040) | Scheduled Date `stock.picking.batch.group_by_scheduled_date` | Operation Deck › Batch Transfers; Batch Transfers › Dispatch Calendar | Not offered in the list itself; the Operation Deck has groups for many lists |
| [D-041](d-batches-and-waves.md#d-041) | Vehicle Category `stock.picking.batch.group_by_vehicle_category_id` | Batch Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [D-044](d-batches-and-waves.md#d-044) | Responsible `stock.picking.batch.user` | Operation Deck › Batch Transfers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-061](e-stock-and-counts.md#e-061) | Lot/Serial Number `stock.quant.Lot_Serial_number` | Operation Deck › Locations, Physical Inventory | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-063](e-stock-and-counts.md#e-063) | Location `stock.quant.locationgroup` | Operation Deck › Locations, Physical Inventory | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-064](e-stock-and-counts.md#e-064) | Owner `stock.quant.owner` | Operation Deck › Locations, Physical Inventory | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-065](e-stock-and-counts.md#e-065) | Package `stock.quant.package` | Operation Deck › Locations, Physical Inventory | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-066](e-stock-and-counts.md#e-066) | Product Category `stock.quant.productcategorygroup` | Stock | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-067](e-stock-and-counts.md#e-067) | Product `stock.quant.productgroup` | Operation Deck › Locations, Physical Inventory | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-068](e-stock-and-counts.md#e-068) | Storage Category `stock.quant.storagecategorygroup` | Stock | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-069](e-stock-and-counts.md#e-069) | Location `stock.scrap.location` | Operation Deck › Scrap Orders | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-070](e-stock-and-counts.md#e-070) | Product `stock.scrap.product` | Operation Deck › Scrap Orders | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-071](e-stock-and-counts.md#e-071) | Scrap Location `stock.scrap.scrap_location` | Operation Deck › Scrap Orders | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-072](e-stock-and-counts.md#e-072) | Transfer `stock.scrap.transfer` | Operation Deck › Scrap Orders | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-102](e-stock-and-counts.md#e-102) | Product Categ `stock.quant.product_categ_id` | Stock | Not offered in the list itself; the Operation Deck has groups for many lists |
| [E-109](e-stock-and-counts.md#e-109) | Storage Category `stock.quant.storage_category_id` | Stock | Not offered in the list itself; the Operation Deck has groups for many lists |
| [G-018](g-lots-and-expiry.md#g-018) | Creation date `stock.lot.group_by_creation_date` | Operation Deck › Lots / Serial Numbers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [G-019](g-lots-and-expiry.md#g-019) | Location `stock.lot.group_by_location` | Lots & Serial Numbers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [G-021](g-lots-and-expiry.md#g-021) | Product `stock.lot.group_by_product` | Operation Deck › Lots / Serial Numbers | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-046](h-places-and-packages.md#h-046) | Location Type `stock.location.usage` | Operation Deck › Locations | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-047](h-places-and-packages.md#h-047) | Warehouse `stock.location.warehouse` | Locations | The warehouse is not a field of a location; the path begins with its short name |
| [H-048](h-places-and-packages.md#h-048) | Location `stock.package.location` | Operation Deck › Packages | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-049](h-places-and-packages.md#h-049) | Package Type `stock.package.package_type` | Operation Deck › Packages | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-050](h-places-and-packages.md#h-050) | Location `stock.package.history.location` | Package History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-051](h-places-and-packages.md#h-051) | Package Type `stock.package.history.package_type` | Package History | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-052](h-places-and-packages.md#h-052) | Location: When arrives to `stock.putaway.rule.location_in` | Operation Deck › Putaway Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-053](h-places-and-packages.md#h-053) | Location: Store to `stock.putaway.rule.location_out` | Operation Deck › Putaway Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [H-070](h-places-and-packages.md#h-070) | Warehouse `stock.location.warehouse_id` | Locations | The warehouse is not a field of a location; the path begins with its short name |
| [I-040](i-routes-and-replenishment.md#i-040) | Destination Location `stock.rule.groupby_location_dest` | Stock Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-041](i-routes-and-replenishment.md#i-041) | Route `stock.rule.groupby_route` | Operation Deck › Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-042](i-routes-and-replenishment.md#i-042) | Warehouse `stock.rule.groupby_warehouse` | Stock Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-043](i-routes-and-replenishment.md#i-043) | Category `stock.warehouse.orderpoint.groupby_category` | Reordering Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-044](i-routes-and-replenishment.md#i-044) | Location `stock.warehouse.orderpoint.groupby_location` | Operation Deck › Replenishment | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-045](i-routes-and-replenishment.md#i-045) | Product `stock.warehouse.orderpoint.groupby_product` | Operation Deck › Replenishment | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-046](i-routes-and-replenishment.md#i-046) | Warehouse `stock.warehouse.orderpoint.groupby_warehouse` | Operation Deck › Replenishment | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-047](i-routes-and-replenishment.md#i-047) | Location `stock.warehouse.orderpoint.location` | Operation Deck › Replenishment | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-048](i-routes-and-replenishment.md#i-048) | Product `stock.warehouse.orderpoint.product` | Operation Deck › Replenishment | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-049](i-routes-and-replenishment.md#i-049) | Warehouse `stock.warehouse.orderpoint.warehouse` | Operation Deck › Replenishment | Not offered in the list itself; the Operation Deck has groups for many lists |
| [I-111](i-routes-and-replenishment.md#i-111) | Available Vendor `stock.warehouse.orderpoint.available_vendor` | Reordering Rules | Find the rules of all products that a vendor sells |
| [I-118](i-routes-and-replenishment.md#i-118) | Category `stock.warehouse.orderpoint.product_category_id` | Reordering Rules | Not offered in the list itself; the Operation Deck has groups for many lists |
| [J-014](j-delivery-methods.md#j-014) | Provider `delivery.carrier.provider` | Delivery Methods | Only two providers now |
| [K-019](k-valuation.md#k-019) | Date `stock.landed.cost.group_by_month` | Operation Deck › Landed Costs | Not offered in the list itself; the Operation Deck has groups for many lists |
| [K-020](k-valuation.md#k-020) | Status `stock.landed.cost.status` | Operation Deck › Landed Costs | Not offered in the list itself; the Operation Deck has groups for many lists |

### <a id="filters"></a>Ready-made filters

Do, part 3B. 45 items: 45 different. Most of these can be reached with the general filter or on the Operation Deck. Proposal: add them where a group is added.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-083](c-transfers.md#c-083) | Inventory `stock.move.inventory` | Operation Deck › Moves Analysis; Stock Moves (Filter: Inventory Adjustment) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-087](c-transfers.md#c-087) | Date `stock.move.today` | Operation Deck › Moves Analysis; Stock Moves (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-088](c-transfers.md#c-088) | `stock.move.line.date` | Operation Deck › Moves History; Stock Move Lines › Moves History (Filter: Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-090](c-transfers.md#c-090) | Last 12 Months `stock.move.line.filter_last_12_months` | Stock Move Lines › Moves History (Filter: Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-091](c-transfers.md#c-091) | Last 30 Days `stock.move.line.filter_last_30_days` | Operation Deck › Moves History; Stock Move Lines › Moves History (Filter: Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-092](c-transfers.md#c-092) | Last 3 Months `stock.move.line.filter_last_3_months` | Stock Move Lines › Moves History (Filter: Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-093](c-transfers.md#c-093) | Incoming `stock.move.line.incoming` | Stock Move Lines › Moves History (quick filters From, To) | By place, not by type of operation |
| [C-094](c-transfers.md#c-094) | Internal `stock.move.line.internal` | Stock Move Lines › Moves History (quick filters From, To) | By place, not by type of operation |
| [C-096](c-transfers.md#c-096) | Manufacturing `stock.move.line.manufacturing` | Stock Move Lines › Moves History (quick filters From, To) | By place, not by type of operation |
| [C-097](c-transfers.md#c-097) | Outgoing `stock.move.line.outgoing` | Stock Move Lines › Moves History (quick filters From, To) | By place, not by type of operation |
| [C-103](c-transfers.md#c-103) | After `stock.picking.after` | Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-106](c-transfers.md#c-106) | Before `stock.picking.before` | Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-107](c-transfers.md#c-107) | Tomorrow `stock.picking.day_1` | Operation Deck › Transfers; Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-108](c-transfers.md#c-108) | The day after tomorrow `stock.picking.day_2` | Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-118](c-transfers.md#c-118) | Starred `stock.picking.starred` | Operation Deck › Transfers; Transfers (Filter: Priority) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-119](c-transfers.md#c-119) | To Do `stock.picking.to_do_transfers` | Operation Deck › Transfers; Transfers › To Process | To Process shows everybody's transfers |
| [C-120](c-transfers.md#c-120) | Today `stock.picking.today` | Operation Deck › Transfers; Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [C-122](c-transfers.md#c-122) | Yesterday `stock.picking.yesterday` | Operation Deck › Transfers; Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [D-030](d-batches-and-waves.md#d-030) | Next 7 Days `stock.picking.batch.filter_next_7_days` | Batch Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [D-031](d-batches-and-waves.md#d-031) | Today `stock.picking.batch.filter_today` | Batch Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [D-032](d-batches-and-waves.md#d-032) | Tomorrow `stock.picking.batch.filter_tomorrow` | Batch Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [D-035](d-batches-and-waves.md#d-035) | Scheduled Date `stock.picking.batch.scheduled_date` | Batch Transfers › Dispatch Calendar; Batch Transfers (Filter: Scheduled Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [D-036](d-batches-and-waves.md#d-036) | To Do `stock.picking.batch.to_do_transfers` | Operation Deck › Batch Transfers; Batch Transfers › Batch Transfers (quick filter Status) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [D-037](d-batches-and-waves.md#d-037) | Own Fleet `stock.picking.batch.vehicle_id` | Batch Transfers (Filter: Vehicle is not empty) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [E-051](e-stock-and-counts.md#e-051) | Alert Lots `stock.quant.alert_lots` | Lots & Serial Numbers › Expiration Alerts | A list of lots, not of stock lines |
| [E-053](e-stock-and-counts.md#e-053) | Expired Lots `stock.quant.expired_lots` | Lots & Serial Numbers › Expired Lots | A list of lots, not of stock lines |
| [E-054](e-stock-and-counts.md#e-054) | `stock.quant.filter_in_date` | Stock › Stock (Filter: Incoming Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [E-057](e-stock-and-counts.md#e-057) | Negative Stock `stock.quant.negative` | Operation Deck › Physical Inventory; Stock › Stock (Filter: On Hand) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [E-058](e-stock-and-counts.md#e-058) | To Apply `stock.quant.to_apply` | Operation Deck › Physical Inventory; Stock › Physical Inventory (Filter: Counted is not empty) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [E-060](e-stock-and-counts.md#e-060) | Transit Locations `stock.quant.transit_loc` | Operation Deck › Locations; Stock (Filter: Location) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [E-104](e-stock-and-counts.md#e-104) | Product Template `stock.quant.product_tmpl_id` | Stock › Stock (quick filter Product) | By variant |
| [E-112](e-stock-and-counts.md#e-112) | Warehouse `stock.quant.warehouse_id` | Stock › Stock (Filter: Location) | By the path of the place |
| [E-122](e-stock-and-counts.md#e-122) | Create Date `stock.scrap.create_date` | Scrap (Filter: Creation Time) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [F-026](f-products-and-forecast.md#f-026) | Available Products `product.product.real_stock_available` | Operation Deck › Product Variants; Product Variants › Product Variants (Filter: On Hand) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [F-027](f-products-and-forecast.md#f-027) | Negative Forecasted Quantity `product.product.real_stock_negative` | Operation Deck › Product Variants; Product Variants › Product Variants (Filter: Forecasted) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [F-029](f-products-and-forecast.md#f-029) | Tracked Stock `product.template.is_storable` | Products › List (Filter: Track Inventory) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [G-013](g-lots-and-expiry.md#g-013) | Creation Date `stock.lot.creation_date` | Lots & Serial Numbers › Lots & Serial Numbers (Filter: Creation Time) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [G-016](g-lots-and-expiry.md#g-016) | On Hand `stock.lot.on_hand` | Operation Deck › Lots / Serial Numbers; Lots & Serial Numbers › Lots & Serial Numbers (Filter: On Hand Quantity) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [H-039](h-places-and-packages.md#h-039) | In internal locations `stock.package.internal` | Packages › Packages (Filter: Location) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [H-040](h-places-and-packages.md#h-040) | Main Packages `stock.package.main_packages` | Packages › Packages (Filter: Container is empty) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [H-041](h-places-and-packages.md#h-041) | In internal locations `stock.package.history.internal` | Package History › Package History (Filter: Destination Location) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [H-042](h-places-and-packages.md#h-042) | Main Packages `stock.package.history.main_packages` | Package History › Package History (Filter: Destination Container is empty) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [H-043](h-places-and-packages.md#h-043) | Rules on Categories `stock.putaway.rule.filter_to_rules_on_category` | Putaway Rules › Putaway Rules (Filter: Product Category is not empty) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [H-044](h-places-and-packages.md#h-044) | Rules on Products `stock.putaway.rule.filter_to_rules_on_product` | Putaway Rules › Putaway Rules (Filter: Product is not empty) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |
| [K-015](k-valuation.md#k-015) | Date `stock.landed.cost.date` | Operation Deck › Landed Costs; Landed Costs (Filter: Date) | Through the general filter of the list, a view or the Operation Deck; not as a ready-made filter of the same name |

### <a id="replinfo"></a>Window that explains a replenishment: dates, forecast, other vendors, other warehouses

Do, part 3B. 28 items: 1 different, 27 missing. EMS shows the result, not how it came about.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-013](f-products-and-forecast.md#f-013) | Set as Supplier `product.supplierinfo.action_set_supplier` | Reordering Rules › Vendor, Vendors of This Product | The vendor is chosen in the field |
| [F-065](f-products-and-forecast.md#f-065) | Last Purchase `product.supplierinfo.last_purchase_date` | Vendor Pricelists | When it was last bought from this vendor |
| [I-003](i-routes-and-replenishment.md#i-003) | form of stock.replenishment.info `view_stock_replenishment_info` | Reordering Rules | No window that explains the dates and offers other vendors and warehouses |
| [I-004](i-routes-and-replenishment.md#i-004) | list of stock.replenishment.option `replenishment_option_tree_view` | Reordering Rules | Choose another warehouse to replenish from, with its free quantity and lead time |
| [I-005](i-routes-and-replenishment.md#i-005) | form of stock.replenishment.option `replenishment_option_warning_view` | Reordering Rules | Question when that warehouse has less than needed |
| [I-019](i-routes-and-replenishment.md#i-019) | Save `stock.replenishment.info.?Save` | Reordering Rules | The window Replenishment Information |
| [I-021](i-routes-and-replenishment.md#i-021) | Order `stock.replenishment.option.order_all` | Reordering Rules | The window Replenishment Information |
| [I-022](i-routes-and-replenishment.md#i-022) | Order `stock.replenishment.option.order_avbl` | Reordering Rules | The window Replenishment Information |
| [I-023](i-routes-and-replenishment.md#i-023) | Select Route `stock.replenishment.option.select_route` | Reordering Rules | The window Replenishment Information |
| [I-031](i-routes-and-replenishment.md#i-031) | Replenishment Information `stock.warehouse.orderpoint.action_stock_replenishment_info` | Reordering Rules | The window Replenishment Information |
| [I-032](i-routes-and-replenishment.md#i-032) | Forecast Description `stock.warehouse.orderpoint.stock.action_stock_replenishment_info` | Reordering Rules | The window Replenishment Information |
| [I-061](i-routes-and-replenishment.md#i-061) | Based on `stock.replenishment.info.based_on` | Reordering Rules | The window Replenishment Information |
| [I-062](i-routes-and-replenishment.md#i-062) | Json Lead Days `stock.replenishment.info.json_lead_days` | Reordering Rules | The window Replenishment Information |
| [I-063](i-routes-and-replenishment.md#i-063) | Json Replenishment Graph `stock.replenishment.info.json_replenishment_graph` | Reordering Rules | The window Replenishment Information |
| [I-064](i-routes-and-replenishment.md#i-064) | Percent Factor `stock.replenishment.info.percent_factor` | Reordering Rules | The window Replenishment Information |
| [I-065](i-routes-and-replenishment.md#i-065) | Max `stock.replenishment.info.product_max_qty` | Reordering Rules | The window Replenishment Information |
| [I-066](i-routes-and-replenishment.md#i-066) | Min `stock.replenishment.info.product_min_qty` | Reordering Rules | The window Replenishment Information |
| [I-067](i-routes-and-replenishment.md#i-067) | Product Uom Name `stock.replenishment.info.product_uom_name` | Reordering Rules | The window Replenishment Information |
| [I-068](i-routes-and-replenishment.md#i-068) | Supplierinfo `stock.replenishment.info.supplierinfo_ids` | Reordering Rules | The window Replenishment Information |
| [I-069](i-routes-and-replenishment.md#i-069) | Wh Replenishment Option `stock.replenishment.info.wh_replenishment_option_ids` | Reordering Rules | The window Replenishment Information |
| [I-070](i-routes-and-replenishment.md#i-070) | Available Quantity `stock.replenishment.option.free_qty` | Reordering Rules | The window Replenishment Information |
| [I-071](i-routes-and-replenishment.md#i-071) | Lead Time `stock.replenishment.option.lead_time` | Reordering Rules | The window Replenishment Information |
| [I-072](i-routes-and-replenishment.md#i-072) | Warehouse Location `stock.replenishment.option.location_id` | Reordering Rules | The window Replenishment Information |
| [I-073](i-routes-and-replenishment.md#i-073) | Qty To Order `stock.replenishment.option.qty_to_order` | Reordering Rules | The window Replenishment Information |
| [I-074](i-routes-and-replenishment.md#i-074) | Route `stock.replenishment.option.route_id` | Reordering Rules | The window Replenishment Information |
| [I-075](i-routes-and-replenishment.md#i-075) | Uom `stock.replenishment.option.uom` | Reordering Rules | The window Replenishment Information |
| [I-076](i-routes-and-replenishment.md#i-076) | Warehouse `stock.replenishment.option.warehouse_id` | Reordering Rules | The window Replenishment Information |
| [I-077](i-routes-and-replenishment.md#i-077) | Warning Message `stock.replenishment.option.warning_message` | Reordering Rules | The window Replenishment Information |

### <a id="activities"></a>Activities on transfers, lots and batches; the person responsible for a product

Do, part 3B. 22 items: 1 different, 21 missing. Planned to-dos exist for orders, invoices and other documents, not for these. The responsible person of the product is told in Odoo when a replenishment fails or a lot is about to expire.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-028](c-transfers.md#c-028) | activity of stock.picking `stock_picking_view_activity` | Transfers | Activities cannot be planned on a transfer, so there is no overview of them |
| [C-099](c-transfers.md#c-099) | Warnings `stock.picking.activities_exception` |   | Activities cannot be planned here |
| [C-100](c-transfers.md#c-100) | Late Activities `stock.picking.activities_overdue` |   | Activities cannot be planned here |
| [C-101](c-transfers.md#c-101) | Today Activities `stock.picking.activities_today` |   | Activities cannot be planned here |
| [C-102](c-transfers.md#c-102) | Future Activities `stock.picking.activities_upcoming_all` |   | Activities cannot be planned here |
| [C-112](c-transfers.md#c-112) | My Activities `stock.picking.filter_activities_my` |   | Activities cannot be planned here |
| [C-218](c-transfers.md#c-218) | Activity Exception Decoration `stock.picking.activity_exception_decoration` | Transfers | Activities cannot be planned here |
| [C-219](c-transfers.md#c-219) | Activity `stock.picking.activity_ids` | Transfers | Activities cannot be planned here |
| [C-220](c-transfers.md#c-220) | Activity type `stock.picking.activity_type_id` | Transfers | Activities cannot be planned here |
| [C-221](c-transfers.md#c-221) | Activities of `stock.picking.activity_user_id` | Transfers | Activities cannot be planned here |
| [D-024](d-batches-and-waves.md#d-024) | Late Activities `stock.picking.batch.activities_overdue` |   | Activities cannot be planned here |
| [D-025](d-batches-and-waves.md#d-025) | Today Activities `stock.picking.batch.activities_today` |   | Activities cannot be planned here |
| [D-026](d-batches-and-waves.md#d-026) | Future Activities `stock.picking.batch.activities_upcoming_all` |   | Activities cannot be planned here |
| [D-029](d-batches-and-waves.md#d-029) | My Activities `stock.picking.batch.filter_activities_my` |   | Activities cannot be planned here |
| [D-052](d-batches-and-waves.md#d-052) | Activity Exception Decoration `stock.picking.batch.activity_exception_decoration` | Batch Transfers | Activities cannot be planned here |
| [F-087](f-products-and-forecast.md#f-087) | Responsible `product.template.responsible_id` | Products | The person who is told when a replenishment fails, a lot is about to expire or a transfer has a problem |
| [G-009](g-lots-and-expiry.md#g-009) | Late Activities `stock.lot.activities_overdue` |   | Activities cannot be planned here |
| [G-010](g-lots-and-expiry.md#g-010) | Today Activities `stock.lot.activities_today` |   | Activities cannot be planned here |
| [G-011](g-lots-and-expiry.md#g-011) | Future Activities `stock.lot.activities_upcoming_all` |   | Activities cannot be planned here |
| [G-015](g-lots-and-expiry.md#g-015) | My Activities `stock.lot.filter_activities_my` |   | Activities cannot be planned here |
| [G-022](g-lots-and-expiry.md#g-022) | Activity `stock.lot.activity_ids` | Lots & Serial Numbers | Activities cannot be planned here |
| [G-045](g-lots-and-expiry.md#g-045) | An alert for lots that reach their alert date | Lots & Serial Numbers › Expiration Alerts; a message in the app every morning at 06:15 | A message in the app to the owner of the lot record; Odoo makes a to-do for the person responsible for the product |

### <a id="conflicts"></a>Counts: the lines whose stock changed since, one by one

Do, part 3B. 13 items: 13 different. EMS asks once for all lines.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-002](e-stock-and-counts.md#e-002) | form of stock.inventory.conflict `stock_inventory_conflict_form_view` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines instead of a list line by line |
| [E-052](e-stock-and-counts.md#e-052) | Conflicts `stock.quant.conflicts` | Operation Deck › Physical Inventory | One choice for all lines, the lines are not listed |
| [E-076](e-stock-and-counts.md#e-076) | Conflicts `stock.inventory.conflict.quant_to_fix_ids` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-077](e-stock-and-counts.md#e-077) | Company `stock.inventory.conflict/quant_to_fix_ids.company_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-078](e-stock-and-counts.md#e-078) | Difference `stock.inventory.conflict/quant_to_fix_ids.inventory_diff_quantity` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-079](e-stock-and-counts.md#e-079) | Counted Quantity `stock.inventory.conflict/quant_to_fix_ids.inventory_quantity` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-080](e-stock-and-counts.md#e-080) | Location `stock.inventory.conflict/quant_to_fix_ids.location_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-081](e-stock-and-counts.md#e-081) | Lot `stock.inventory.conflict/quant_to_fix_ids.lot_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-082](e-stock-and-counts.md#e-082) | Owner `stock.inventory.conflict/quant_to_fix_ids.owner_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-083](e-stock-and-counts.md#e-083) | Package `stock.inventory.conflict/quant_to_fix_ids.package_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-084](e-stock-and-counts.md#e-084) | Product `stock.inventory.conflict/quant_to_fix_ids.product_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-085](e-stock-and-counts.md#e-085) | Product Uom `stock.inventory.conflict/quant_to_fix_ids.product_uom_id` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |
| [E-086](e-stock-and-counts.md#e-086) | Quantity `stock.inventory.conflict/quant_to_fix_ids.quantity` | Stock › Apply All (If Stock Changed Since Count) | One choice for all lines, the lines are not listed |

### <a id="stockreport"></a>Stock report by product, with the panel of warehouses

Do, part 3B. 9 items: 9 different. On the Operation Deck without that panel; the total of free goods for a product is missing.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-016](a-menus-and-settings.md#a-016) | Stock `menu_product_stock` | Operation Deck › Inventory › Reporting › Stock; Product Variants; page \*Inventory at Date\* | A list of all products with stock, value and buttons stands only on the Operation Deck, without the panel of warehouses and locations at the left; the worksheet Product Variants has the numbers on its form |
| [F-001](f-products-and-forecast.md#f-001) | list of product.product `product_product_stock_tree` | Operation Deck › Reporting › Stock; Product Variants | See menu Reporting › Stock |
| [F-046](f-products-and-forecast.md#f-046) | Free to Use `product.product.free_qty` | Stock › Free To Use | On the stock line, no total for each product |
| [F-047](f-products-and-forecast.md#f-047) | Incoming `product.product.incoming_qty` | Product Variants › Incoming and Outgoing | A list on the form, no column in the product list |
| [F-049](f-products-and-forecast.md#f-049) | Location `product.product.location_id` | Stock › Stock (Filter: Location); Product Variants › Stock by Location | Odoo's product list can show the stock of one place only |
| [F-054](f-products-and-forecast.md#f-054) | Outgoing `product.product.outgoing_qty` | Product Variants › Incoming and Outgoing | A list on the form, no column in the product list |
| [F-064](f-products-and-forecast.md#f-064) | Warehouse `product.product.warehouse_id` | Stock › Stock (Filter: Location); Forecast (page) | Odoo's product list can show the stock of one warehouse only |
| [F-075](f-products-and-forecast.md#f-075) | Location `product.template.location_id` | Stock › Stock (Filter: Location) | Odoo's product list can show the stock of one place only |
| [F-100](f-products-and-forecast.md#f-100) | Warehouse `product.template.warehouse_id` | Stock › Stock (Filter: Location) | Odoo's product list can show the stock of one warehouse only |

### <a id="forecastreport"></a>Forecasted report: graph, pairs of supply and demand, Reserve on a line

Do, part 3B. 9 items: 8 different, 1 missing. EMS has a list on the product and a page with tables.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-002](f-products-and-forecast.md#f-002) | graph of report.stock.quantity `stock_report_view_graph` | Dashboards › Forecast (page) | Tables of incoming and outgoing by day instead of a line graph; a graph on the Operation Deck |
| [F-008](f-products-and-forecast.md#f-008) | View Availability `product.product.action_product_forecast_report` | Product Variants › Incoming and Outgoing; Forecast (page) | A list on the form and a page of tables instead of the Forecasted report with its graph, its pairs of supply and demand and its buttons |
| [F-017](f-products-and-forecast.md#f-017) | On Hand Forecasted `product.template.action_product_tmpl_forecast_report` | Products › Incoming and Outgoing; Forecast (page) | As on the variant |
| [F-101](f-products-and-forecast.md#f-101) | Date `report.stock.quantity.date` | Forecast (page) | The forecast is a table for one chosen day, no graph over time |
| [F-102](f-products-and-forecast.md#f-102) | Product `report.stock.quantity.product_id` | Forecast (page) | In the tables of the page Forecast |
| [F-103](f-products-and-forecast.md#f-103) | Quantity `report.stock.quantity.product_qty` | Forecast (page) | In the tables of the page Forecast |
| [I-027](i-routes-and-replenishment.md#i-027) | Forecast Report `stock.warehouse.orderpoint.action_product_forecast_report` | Forecast (page) | No button on the rule |
| [N-042](n-prints-and-rights.md#n-042) | Forecasted Report `stock_forecasted_product_product_action` | Product Variants › Incoming and Outgoing; Forecast (page) | No graph, no pairs of supply and demand, no Reserve / Unreserve on a line |
| [N-043](n-prints-and-rights.md#n-043) | Forecasted Report `stock_forecasted_product_template_action` | Products › Incoming and Outgoing; Forecast (page) | No graph, no pairs of supply and demand, no Reserve / Unreserve on a line |

### <a id="routesreport"></a>Product Routes Report and the picture of a route

Do, part 3B. 8 items: 8 missing. Decided on 27 Dec.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-014](f-products-and-forecast.md#f-014) | View Diagram `product.template.%(action_open_routes)d` | Products › Routes | The picture of the routes of a product |
| [F-023](f-products-and-forecast.md#f-023) | Routes `action_open_routes` | Products | Part of the Product Routes Report |
| [I-010](i-routes-and-replenishment.md#i-010) | form of stock.rules.report `view_stock_rules_report` | Products | Product Routes Report: choose the warehouses |
| [I-025](i-routes-and-replenishment.md#i-025) | Overview `stock.rules.report.print_report` | Products | Part of the Product Routes Report |
| [I-108](i-routes-and-replenishment.md#i-108) | Product `stock.rules.report.product_id` | Products | Part of the Product Routes Report |
| [I-109](i-routes-and-replenishment.md#i-109) | Apply specific routes `stock.rules.report.so_route_ids` | Products | Part of the Product Routes Report |
| [I-110](i-routes-and-replenishment.md#i-110) | Warehouses `stock.rules.report.warehouse_ids` | Products | Part of the Product Routes Report |
| [N-077](n-prints-and-rights.md#n-077) | Product Routes Report `action_report_stock_rule` | Products | Part of the Product Routes Report |

### <a id="stockcharts"></a>Charts: age of the stock, negative stock, average delay, fill rate

Do, part 3B. 7 items: 7 missing. Decided on 28 Dec. Which goods lie for how long, which balances are below zero, how late transfers are on average, and how much of what was asked for was delivered.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-171](e-stock-and-counts.md#e-171) | Warehouse Metrics: Ageing stock qty by product and creation date |   | Which goods lie for how long |
| [E-172](e-stock-and-counts.md#e-172) | Warehouse Metrics: Ageing stock value by product and creation date |   | A chart of Odoo's dashboard |
| [E-175](e-stock-and-counts.md#e-175) | Warehouse Metrics: Lines with negative stock |   | A filter of the list Stock shows them |
| [E-178](e-stock-and-counts.md#e-178) | Warehouse Metrics: Top 10 products with negative stock |   | A chart of Odoo's dashboard |
| [P-048](p-paid-parts.md#p-048) | Operation analysis: Avg Delay | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |
| [P-050](p-paid-parts.md#p-050) | Operation analysis: Fill Rate by Demand | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |
| [P-051](p-paid-parts.md#p-051) | Operation analysis: Fill rate | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |

### <a id="massactions"></a>Buttons above ticked transfers (Confirm, Check Availability, Validate, Print, Cancel)

Do, part 3B. 6 items: 6 different. Only Add to Batch is there; many transfers together go through a batch.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-153](c-transfers.md#c-153) | Backorder Confirmation Lines `stock.backorder.confirmation.backorder_confirmation_line_ids` | Batch Transfers › Validate | One answer for all partly done transfers; for different answers they are validated one by one |
| [C-154](c-transfers.md#c-154) | Picking `stock.backorder.confirmation/backorder_confirmation_line_ids.picking_id` | Batch Transfers › Validate | One answer for all partly done transfers; for different answers they are validated one by one |
| [C-155](c-transfers.md#c-155) | To Backorder `stock.backorder.confirmation/backorder_confirmation_line_ids.to_backorder` | Batch Transfers › Validate | One answer for all partly done transfers; for different answers they are validated one by one |
| [N-060](n-prints-and-rights.md#n-060) | Labels `action_print_labels` | Transfers › Print Labels; Batch Transfers › Print Labels | One transfer at a time in the list; many together through a batch |
| [N-063](n-prints-and-rights.md#n-063) | Unreserve `action_unreserve_picking` | Transfers › Unreserve; Batch Transfers › Unreserve | One transfer at a time in the list; many together through a batch |
| [N-064](n-prints-and-rights.md#n-064) | Validate `action_validate_picking` | Transfers › Validate; Batch Transfers › Validate | One transfer at a time in the list; many together through a batch |

### <a id="expirysigns"></a>Expiration date typed on the receipt, and a sign on expired lots

Do, part 3B. 5 items: 5 different. In EMS the date is worked out when the lot is made and corrected on the lot.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-198](c-transfers.md#c-198) | Expiration Date `stock.move.line.expiration_date` | Lots & Serial Numbers › Expiration Date | Worked out from the product when the lot is made, corrected on the lot; not shown or typed on the line of the receipt |
| [C-214](c-transfers.md#c-214) | Removal Date `stock.move.line.removal_date` | Lots & Serial Numbers › Removal Date | Not shown on the line |
| [E-091](e-stock-and-counts.md#e-091) | Expiration Date `stock.quant.expiration_date` | Lots & Serial Numbers › Expiration Date | On the lot, not on the stock line |
| [E-107](e-stock-and-counts.md#e-107) | Removal Date `stock.quant.removal_date` | Lots & Serial Numbers › Removal Date | On the lot, not on the stock line |
| [G-034](g-lots-and-expiry.md#g-034) | Product Expiry Alert `stock.lot.product_expiry_alert` | Lots & Serial Numbers › Expiration Alerts, Expired Lots | Lists; no sign on the lot itself |

### <a id="lotorders"></a>Orders and purchases of a lot

Do, part 3B. 4 items: 4 missing. Useful for a recall. Today the orders and purchases of a lot are found through its transfers, one by one.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [G-007](g-lots-and-expiry.md#g-007) | Purchases `stock.lot.action_view_po` | Lots & Serial Numbers | The purchase orders of a lot are found through its transfer |
| [G-008](g-lots-and-expiry.md#g-008) | Sales `stock.lot.action_view_so` | Lots & Serial Numbers | The sales orders of a lot are found through its transfer |
| [G-038](g-lots-and-expiry.md#g-038) | Purchase order count `stock.lot.purchase_order_count` | Lots & Serial Numbers | The number of orders of the lot |
| [G-041](g-lots-and-expiry.md#g-041) | Sale order count `stock.lot.sale_order_count` | Lots & Serial Numbers | The number of orders of the lot |

### <a id="pickdesc"></a>Texts for the warehouse on the picking list

Do, part 3B. 4 items: 1 different, 3 missing. Three texts on the product: for receipts, deliveries and internal transfers.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-068](f-products-and-forecast.md#f-068) | Description on Picking `product.template.description_picking` | Products | A text for internal transfers |
| [F-069](f-products-and-forecast.md#f-069) | Description on Receptions `product.template.description_pickingin` | Products | A text for receipts, printed for the warehouse |
| [F-070](f-products-and-forecast.md#f-070) | Description on Delivery Orders `product.template.description_pickingout` | Products | A text for deliveries, printed on the picking list and the delivery slip |
| [N-090](n-prints-and-rights.md#n-090) | Picking Operations `action_report_picking` | Transfers › Picking Operations (print) | Without the product's text for the warehouse and without the packs of a line |

### <a id="traceability"></a>One traceability report, up and down the chain, with a print

Do, part 3B. 3 items: 3 different. The information is there in several lists on the lot; for a recall one report is needed.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-051](c-transfers.md#c-051) | Traceability `stock.picking.%(action_stock_report)d` | Transfers › Detailed Operations; Lots & Serial Numbers › Traceability | Opened from the lot, not from the transfer |
| [G-004](g-lots-and-expiry.md#g-004) | Traceability `stock.lot.%(action_stock_report)d` | Lots & Serial Numbers › Traceability, Made In, Used In, Unbuild Orders | Lists on the lot instead of one report that opens step by step up and down the chain, with a print |
| [N-041](n-prints-and-rights.md#n-041) | Traceability Report `action_stock_report` | Lots & Serial Numbers › Traceability, Made In, Used In, Unbuild Orders | Lists on the lot instead of one report that opens step by step up and down the chain, with a print |

### <a id="countreason"></a>Reason of a count, also for Apply All

Do, part 3B. 3 items: 1 different, 2 missing. Afterwards nobody knows why the stock was changed. Apply All does not ask; Odoo writes the reason on the moves.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-001](e-stock-and-counts.md#e-001) | form of stock.inventory.adjustment.name `stock_inventory_adjustment_name_form_view` | Stock › Apply All | Apply All does not ask for a reason; Odoo writes it on the moves |
| [E-020](e-stock-and-counts.md#e-020) | Update Quantities `stock.inventory.adjustment.name.action_apply` | Stock › Apply All | Without the reason |
| [E-075](e-stock-and-counts.md#e-075) | Inventory Reason `stock.inventory.adjustment.name.inventory_adjustment_name` | Stock › Apply All | The reason of a count |

### <a id="countdate"></a>Another date for a count that is typed later

Do, part 3B. 3 items: 3 missing. A count of 31 December that is typed in January belongs to December.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-073](e-stock-and-counts.md#e-073) | Accounting Date `stock.inventory.adjustment.name.accounting_date` | Stock › Apply All | The day of a count |
| [E-074](e-stock-and-counts.md#e-074) | Counting Date `stock.inventory.adjustment.name.counting_date` | Stock › Apply All | The day of the count, when it is typed in later |
| [E-087](e-stock-and-counts.md#e-087) | Accounting Date `stock.quant.accounting_date` | Stock | Another date for the value of a count |

### <a id="rulemessage"></a>What a rule does, in words, and who is told when it fails

Do, part 3B. 2 items: 1 different, 1 missing. A wrong rule is found faster when the screen says in words what it does.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [I-105](i-routes-and-replenishment.md#i-105) | Rule Message `stock.rule.rule_message` | Stock Rules | The sentence and picture that explain what the rule does |
| [I-135](i-routes-and-replenishment.md#i-135) | People are told when a procurement fails | Reordering Rules; Orders | The reason stands on the rule or as a to-do on the document, not as an activity for the person responsible for the product |

### <a id="lotcustomer"></a>Which customer has a lot

Do, part 3B. 2 items: 2 missing. For a recall.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [G-012](g-lots-and-expiry.md#g-012) | At Customer `stock.lot.at_customer` | Lots & Serial Numbers | Lots that a customer has now: only one by one through Traceability |
| [G-033](g-lots-and-expiry.md#g-033) | Customer `stock.lot.partner_ids` | Lots & Serial Numbers | The customers who have the lot |

### <a id="movepackaging"></a>Packs on the picking list (2 boxes of 12)

Do, part 3B. 2 items: 2 missing. The picker takes boxes, not pieces. The number is kept already, it is only not shown.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-171](c-transfers.md#c-171) | Packaging `stock.move.packaging_uom_id` | Stock Moves | Kept, hidden: the packs of a line are not shown to the warehouse |
| [C-172](c-transfers.md#c-172) | Packaging Quantity `stock.move.packaging_uom_qty` | Stock Moves | The packs of a line |

### <a id="expiry-slip"></a>Expiration dates on the delivery slip

Do, part 3B. 2 items: 2 missing. Needed for food and medicine. The lot knows its date, it is only not printed.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-058](a-menus-and-settings.md#a-058) | `group_expiry_date_on_delivery_slip.group_expiry_date_on_delivery_slip` | Transfers › Print › Delivery Slip | The slip shows the lot without its expiration date |
| [N-002](n-prints-and-rights.md#n-002) | Include expiration dates on delivery slip `group_expiry_date_on_delivery_slip` | Transfers › Delivery Slip (print) | The slip shows the lot without its expiration date |

### <a id="availability"></a>Late deliveries as a filter, and a sign on each line

Do, part 3B. 2 items: 1 different, 1 missing. Product Availability is worked out on the form only, so a list cannot use it.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-115](c-transfers.md#c-115) | Late Availability `stock.picking.late_availability` | Transfers › Product Availability | Product Availability is worked out on the form only, so a list cannot be filtered by it |
| [C-160](c-transfers.md#c-160) | Forecast Availability `stock.move.forecast_availability` | Transfers › Product Availability | One text for the whole transfer that names the products that are short, not a sign on every line |

### <a id="blindcount"></a>Count without seeing the expected quantity

Do, part 3B. 2 items: 2 missing. A count is more reliable when the person does not see the number that should be there.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-119](e-stock-and-counts.md#e-119) | Show Expected Quantity `stock.request.count.show_expected_quantity` | Stock › Request a Count | A blind count: the person does not see the quantity that should be there |
| [P-082](p-paid-parts.md#p-082) | The expected quantity is hidden, unless the request says Show Expected Quantity | Barcode › Scan Screen; Stock › Request a Count | The scan screen always shows the expected quantity |

### <a id="scheduler"></a>Run the scheduler by hand

Do, part 3B. 2 items: 2 different. The three timed runs cannot be started by a person.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-032](a-menus-and-settings.md#a-032) | Inventory › Operations › stock.menu_procurement_compute `stock.menu_procurement_compute` | Reordering Rules › Refresh Replenishment (button); timed workflows at 05:10, 05:30 and 06:00 | The scheduler runs by itself once a day, as in Odoo; there is no menu that starts all of it by hand. The button works on the ticked rules |
| [N-100](n-prints-and-rights.md#n-100) | Procurement: run scheduler `ir_cron_scheduler_action` | Workflows at 05:10, 05:30 and 06:00 | Three timed workflows once a day; there is no Run Scheduler button (menu Procurement) |

### <a id="slipdetails"></a>Delivery slip: what is still to come

Do, part 3B. 1 item: 1 different. EMS names the next delivery; Odoo lists the goods.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [N-089](n-prints-and-rights.md#n-089) | Delivery Slip `action_report_delivery` | Transfers › Delivery Slip (print) | What is still to come is given as the number of the next delivery, not as a list; no expiration dates, no HS code, no weight for each package |

### <a id="countsheet"></a>Count sheet for the lines that are ticked

Do, part 3B. 1 item: 1 different. Prints what has to be counted now, instead of a whole location.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [N-097](n-prints-and-rights.md#n-097) | Count Sheet `action_report_inventory` | Locations › Count Sheet (print) | For one location; Odoo prints the stock lines that are ticked |

### <a id="doneby"></a>Who did a movement, in Moves History

Do, part 3B. 1 item: 1 missing. To see who moved the goods without opening each transfer.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-195](c-transfers.md#c-195) | Done By `stock.move.line.create_uid` | Stock Move Lines | Odoo's Moves History says who did it (Done By) |

### <a id="lotseq"></a>A numbering of its own for the lots of a product

Do, part 4. 2 items: 2 missing. Goes well with 1,000 numbers in one go.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-080](f-products-and-forecast.md#f-080) | Next Serial `product.template.next_serial` | Products | The next number of that numbering |
| [F-091](f-products-and-forecast.md#f-091) | Custom Lot/Serial `product.template.serial_prefix_format` | Products | A numbering of its own for the lots or serial numbers of a product |

### <a id="lotpick"></a>Many serial numbers at once on a line

Do, part 4. 1 item: 1 different. Decided on 28 Dec. Today every number has a line of its own; it is reserved, scanned or typed there.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-165](c-transfers.md#c-165) | Serial Numbers `stock.move.lot_ids` | Stock Moves › Detailed Operations, Generate Serials / Lots | No field to pick many serial numbers at once on the line |

### <a id="shipweight"></a>Weight on the scale, with the boxes

Do, part 5. 6 items: 3 different, 3 missing. A courier's price needs the real weight of a parcel.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-255](c-transfers.md#c-255) | Shipping Weight `stock.picking.shipping_weight` | Transfers › Weight | Worked out from the products only; the typed weights of the packages do not count |
| [C-263](c-transfers.md#c-263) | Shipping Weight `stock.put.in.pack.shipping_weight` | Transfers › Put In Pack | The weight on the scale |
| [D-057](d-batches-and-waves.md#d-057) | shipping_volume `stock.picking.batch.estimated_shipping_volume` | Batch Transfers › Volume | Worked out from the products, not from the size of the boxes |
| [D-058](d-batches-and-waves.md#d-058) | shipping_weight `stock.picking.batch.estimated_shipping_weight` | Batch Transfers › Weight | Worked out from the products; the boxes themselves are left out |
| [H-083](h-places-and-packages.md#h-083) | Shipping Weight `stock.package.shipping_weight` | Packages › Weight | The weight on the scale, typed when it differs from the worked out weight |
| [J-020](j-delivery-methods.md#j-020) | Total Order Weight `choose.delivery.carrier.total_weight` | Orders › Add Shipping | The weight of the order can be typed over before the price is worked out |

### <a id="customs"></a>Customs data (HS code, who pays the duties)

Do, part 5. 3 items: 3 missing. Only for parcels to other countries.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-067](f-products-and-forecast.md#f-067) | Origin of Goods `product.template.country_of_origin` | Products | Needed for parcels to other countries |
| [F-072](f-products-and-forecast.md#f-072) | HS Code `product.template.hs_code` | Products | Needed for parcels to other countries |
| [P-038](p-paid-parts.md#p-038) | Customs: duties paid by sender or receiver, export papers | Delivery Methods | Needed for parcels to other countries |

### <a id="autobatch"></a>Automatic batches by courier and by weight

Do, part 5. 2 items: 2 missing. When a courier collects: one batch for each courier, up to a weight.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [B-031](b-operation-types.md#b-031) | Carrier `stock.picking.type.batch_group_by_carrier` | Operation Types › Automatic Batches | Automatic batches by carrier |
| [B-038](b-operation-types.md#b-038) | Maximum weight `stock.picking.type.batch_max_weight` | Operation Types › Automatic Batches | The most weight of an automatic batch |

### <a id="batchorder"></a>The order of the stops in a batch

Do, part 5. 2 items: 2 missing. By hand or by postal code.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-224](c-transfers.md#c-224) | Sequence `stock.picking.batch_sequence` | Batch Transfers › Transfers | The order of the transfers in a batch (the stops of a tour) cannot be set by dragging |
| [D-082](d-batches-and-waves.md#d-082) | The stops of a batch are put in order by postal code | Batch Transfers | The stops cannot be put in order |

### <a id="trackinglinks"></a>One tracking link for each parcel

Do, part 5. 1 item: 1 different. Comes with the connection to a courier.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-023](c-transfers.md#c-023) | form of stock.picking `delivery_tracking_url_warning_form` | Transfers › Tracking URL | One link; several parcels with a link each are not possible |

### <a id="commands"></a>Command barcodes (Validate, Cancel, Put in Pack …) and the sheet to print them

Do, part 6. 9 items: 9 different. Somebody who holds a scanner does not have to touch the screen. The buttons are there already.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-012](p-paid-parts.md#p-012) | A sheet with the barcodes of all operation types and commands, to print | Operation Types › Operation Type Barcode (print) | One page for each operation type; no commands |
| [P-029](p-paid-parts.md#p-029) | Command barcode CANCEL | Transfers › form | On the form of the transfer: Cancel Transfer; the barcode itself is not known |
| [P-030](p-paid-parts.md#p-030) | Command barcode MAIN MENU | Barcode › Scan Screen | The arrow back on the screen; the barcode itself is not known |
| [P-031](p-paid-parts.md#p-031) | Command barcode PRINT DELIVERY SLIP | Transfers › form | On the form of the transfer: Print, or by itself at Validate; the barcode itself is not known |
| [P-032](p-paid-parts.md#p-032) | Command barcode PRINT PICKING OPERATION | Transfers › form | On the form of the transfer: Print; the barcode itself is not known |
| [P-033](p-paid-parts.md#p-033) | Command barcode PUT IN PACK | Barcode › Scan Screen | The button on the screen; the barcode itself is not known |
| [P-034](p-paid-parts.md#p-034) | Command barcode SCRAP | Transfers › form | On the form of the transfer: Scrap; the barcode itself is not known |
| [P-035](p-paid-parts.md#p-035) | Command barcode VALIDATE | Barcode › Scan Screen | The button on the screen; the barcode itself is not known |
| [P-071](p-paid-parts.md#p-071) | Scan WHOUT: the deliveries that are planned | Barcode › Scan Screen | It starts a new delivery; the list opens with a tap on the type |

### <a id="scanadd"></a>Scan screen: add a product by hand, choose the place from a list, a button for a pack

Do, part 6. 5 items: 4 different, 1 missing. For goods whose barcode is missing or cannot be read.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-004](p-paid-parts.md#p-004) | A button for the packaging in the line (6-pack) | Barcode › Scan Screen | Only by scanning the box |
| [P-010](p-paid-parts.md#p-010) | A new transfer from nothing: New, scan, Validate | Barcode › Scan Screen | On a new, empty transfer a product is scanned first; after that packages and places can be scanned |
| [P-014](p-paid-parts.md#p-014) | Add Product by hand, when a barcode is missing | Barcode › Scan Screen; Transfers › Add a Product | Not on the scan screen: a product comes in by its barcode or internal reference; by hand on the form of the transfer |
| [P-015](p-paid-parts.md#p-015) | Add a product to a count by hand | Barcode › Scan Screen | Only by its barcode or internal reference |
| [P-021](p-paid-parts.md#p-021) | Change the place of a line from a list | Barcode › Scan Screen | The place is changed by scanning it, there is no list to choose from |

### <a id="scanbatch"></a>Scan screen: lines of a batch by place

Do, part 6. 1 item: 1 different. The picker walks from place to place, not from transfer to transfer.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-043](p-paid-parts.md#p-043) | Lines of a batch by place, one colour for each order, the package of the order named | Barcode › Scan Screen | Lines stand under their transfer, by place inside it; so the picker walks transfer by transfer, not place by place |

### <a id="email"></a>Delivery e-mail

Do, own task. 1 item: 1 different. Built and switched off on purpose; to be switched on later, see the open task in the Inventory report.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [N-098](n-prints-and-rights.md#n-098) | Shipping: Send by Email `mail_template_data_delivery_confirmation` | Companies › Email Confirmation | Built and switched off on purpose; what is still to do before it is switched on stands in the Inventory report |

## Importance 3: comfort

### <a id="map"></a>Map of the stops of a batch

Do, part 5. 1 item: 1 missing. HAP has a map view; the addresses need a position first.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-045](p-paid-parts.md#p-045) | Map of the stops of a batch, and the way in Google Maps | Batch Transfers | HAP has a map view; the addresses need a position first |

### <a id="productbarcodes"></a>A page to give many products their barcode

Do, part 6. 1 item: 1 different. Once at the start, for all products without a barcode. Today it is typed in the list of variants.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-007](p-paid-parts.md#p-007) | A list to give many products their barcode (Configure Product Barcodes) | Product Variants › Product Variants (Barcode) | The column stands in the list and can be typed there; no page of its own, and no ready filter "has no barcode yet" |

### <a id="iot"></a>Scales and printers connected to the app

Only find out, part 5. 2 items: 2 missing. Decided on 28 Dec: first find out whether a cloud service can be connected, then Li Wei decides. Odoo needs a device box beside the computer.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-011](p-paid-parts.md#p-011) | A scale on the operation type: the weight of the package is read | Operation Types; Packages | The weight is typed |
| [P-060](p-paid-parts.md#p-060) | Papers, labels and courier labels go to a printer by themselves (IoT) | Operation Types › Print on Validation | The files are kept on the transfer and printed by hand |

### <a id="autoprint"></a>Papers go to the printer by themselves

Only find out, part 5. 1 item: 1 different. Decided on 28 Dec: first find out whether a cloud print service can be connected, then Li Wei decides. Today the files are kept on the transfer and printed by hand.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-307](c-transfers.md#c-307) | Papers and labels are printed at Validate | Operation Types › Print on Validation | The files are kept on the transfer; they do not go to a printer by themselves |

### <a id="nomenclature"></a>Own barcode patterns

Later, when a customer needs it. 32 items: 32 missing. Odoo's default patterns and GS1 are built in. Needed only for a customer who prints patterns of its own, for example weight barcodes with another prefix.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-028](a-menus-and-settings.md#a-028) | Inventory › Configuration › Products › menu_wms_barcode_nomenclature_all `menu_wms_barcode_nomenclature_all` |   | The scan screen has Odoo's default patterns and GS1 built in; nobody can add a pattern of their own |
| [M-001](m-barcode-patterns.md#m-001) | form of barcode.nomenclature `view_barcode_nomenclature_form` |   | See menu Barcode Nomenclatures |
| [M-002](m-barcode-patterns.md#m-002) | list of barcode.nomenclature `view_barcode_nomenclature_tree` |   | See menu Barcode Nomenclatures |
| [M-003](m-barcode-patterns.md#m-003) | form of barcode.rule `view_barcode_rule_form` |   | See menu Barcode Nomenclatures |
| [M-004](m-barcode-patterns.md#m-004) | Associated Uom `barcode.nomenclature.associated_uom_id` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-005](m-barcode-patterns.md#m-005) | Gs1 Content Type `barcode.nomenclature.gs1_content_type` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-006](m-barcode-patterns.md#m-006) | Gs1 Decimal Usage `barcode.nomenclature.gs1_decimal_usage` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-007](m-barcode-patterns.md#m-007) | FNC1 Separator `barcode.nomenclature.gs1_separator_fnc1` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-008](m-barcode-patterns.md#m-008) | Is GS1 Nomenclature `barcode.nomenclature.is_gs1_nomenclature` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-009](m-barcode-patterns.md#m-009) | Barcode Nomenclature `barcode.nomenclature.name` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-010](m-barcode-patterns.md#m-010) | Rules `barcode.nomenclature.rule_ids` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-011](m-barcode-patterns.md#m-011) | UPC/EAN Conversion `barcode.nomenclature.upc_ean_conv` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-012](m-barcode-patterns.md#m-012) | Alias `barcode.rule.alias` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-013](m-barcode-patterns.md#m-013) | Associated Uom `barcode.rule.associated_uom_id` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-014](m-barcode-patterns.md#m-014) | Encoding `barcode.rule.encoding` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-015](m-barcode-patterns.md#m-015) | GS1 Content Type `barcode.rule.gs1_content_type` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-016](m-barcode-patterns.md#m-016) | Decimal `barcode.rule.gs1_decimal_usage` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-017](m-barcode-patterns.md#m-017) | Rule Name `barcode.rule.name` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-018](m-barcode-patterns.md#m-018) | Barcode Pattern `barcode.rule.pattern` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-019](m-barcode-patterns.md#m-019) | Sequence `barcode.rule.sequence` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-020](m-barcode-patterns.md#m-020) | Type `barcode.rule.type` | Barcode (scan screen) | The rules by which a barcode is read are built in |
| [M-021](m-barcode-patterns.md#m-021) | You cannot delete '%(name)s' because it's the default barcode nomenclature. |   | The rules by which a barcode is read are built in |
| [M-022](m-barcode-patterns.md#m-022) | There is a syntax error in the barcode pattern %(pattern)s: braces can only contain N's followed by D's. |   | The rules by which a barcode is read are built in |
| [M-023](m-barcode-patterns.md#m-023) | There is a syntax error in the barcode pattern %(pattern)s: empty braces. |   | The rules by which a barcode is read are built in |
| [M-024](m-barcode-patterns.md#m-024) | There is a syntax error in the barcode pattern %(pattern)s: a rule can only contain one pair of braces. |   | The rules by which a barcode is read are built in |
| [M-025](m-barcode-patterns.md#m-025) | '\*' is not a valid Regex Barcode Pattern. Did you mean '.\*'? |   | The rules by which a barcode is read are built in |
| [M-026](m-barcode-patterns.md#m-026) | The barcode pattern %(pattern)s does not lead to a valid regular expression. |   | The rules by which a barcode is read are built in |
| [M-027](m-barcode-patterns.md#m-027) | The FNC1 Separator Alternative is not a valid Regex: %(error)s |   | The rules by which a barcode is read are built in |
| [M-028](m-barcode-patterns.md#m-028) | A GS1 barcode nomenclature pattern was matched. However, the barcode failed to be converted to a valid date: '%(error_message)s' |   | The rules by which a barcode is read are built in |
| [M-029](m-barcode-patterns.md#m-029) | There is something wrong with the barcode rule "%s" pattern. If this rule uses decimal, check it can't get sometime else than a digit as last char for the Application Identifier. Check also … |   | The rules by which a barcode is read are built in |
| [M-030](m-barcode-patterns.md#m-030) | The rule pattern '%(rule)s' is not a valid Regex: %(error)s |   | The rules by which a barcode is read are built in |
| [M-031](m-barcode-patterns.md#m-031) | The rule pattern "%s" is not valid, it needs two groups: - A first one for the Application Identifier (usually 2 to 4 digits); - A second one to catch the value. |   | The rules by which a barcode is read are built in |

### <a id="statbuttons"></a>Buttons from one form to a list

Later, when a customer needs it. 23 items: 23 different. The list is opened by itself and filtered.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-031](e-stock-and-counts.md#e-031) | History `stock.quant.action_inventory_history` | Stock Move Lines › Inventory Adjustment History | A list of all adjustments; no button on the stock line |
| [E-034](e-stock-and-counts.md#e-034) | Replenishment `stock.quant.action_view_orderpoints` | Reordering Rules › Reordering Rules (quick filters) | No button on the stock line |
| [E-035](e-stock-and-counts.md#e-035) | History `stock.quant.action_view_stock_moves` | Stock Move Lines › Moves History (quick filters) | No button on the stock line |
| [F-003](f-products-and-forecast.md#f-003) | Putaway Rules `product.category.%(category_open_putaway)d` | Putaway Rules › Putaway Rules (quick filter Product Category) | No button on the category |
| [F-007](f-products-and-forecast.md#f-007) | Lot/Serial Numbers `product.product.action_open_product_lot` | Lots & Serial Numbers › Lots & Serial Numbers (quick filter Product) | No button on the product |
| [F-010](f-products-and-forecast.md#f-010) | Putaway Rules `product.product.action_view_related_putaway_rules` | Putaway Rules › Putaway Rules (quick filter Product) | No button on the product |
| [F-012](f-products-and-forecast.md#f-012) | Storage Capacities `product.product.action_view_storage_category_capacity` | Storage Capacity Lines › Storage Capacities (quick filter Product) | No button on the product |
| [F-015](f-products-and-forecast.md#f-015) | Lot/Serial Numbers `product.template.action_open_product_lot` | Lots & Serial Numbers › Lots & Serial Numbers (quick filter Product) | No button on the product |
| [F-019](f-products-and-forecast.md#f-019) | Putaway Rules `product.template.action_view_related_putaway_rules` | Putaway Rules › Putaway Rules (quick filter Product) | No button on the product |
| [F-021](f-products-and-forecast.md#f-021) | Storage Capacities `product.template.action_view_storage_category_capacity` | Storage Capacity Lines › Storage Capacities (quick filter Product) | No button on the product |
| [F-024](f-products-and-forecast.md#f-024) | Replenish `action_product_template_replenishment` | Product Variants › Replenish | On the variant only, not on the product |
| [F-051](f-products-and-forecast.md#f-051) | Nbr Moves In `product.product.nbr_moves_in` | Product Variants › Moves History | A list, without the number of the last 12 months |
| [F-052](f-products-and-forecast.md#f-052) | Nbr Moves Out `product.product.nbr_moves_out` | Product Variants › Moves History | A list, without the number of the last 12 months |
| [F-053](f-products-and-forecast.md#f-053) | Reordering Rules `product.product.nbr_reordering_rules` | Product Variants › Reordering Rules | The list instead of a number |
| [F-056](f-products-and-forecast.md#f-056) | Reordering Max Qty `product.product.reordering_max_qty` | Product Variants › Reordering Rules | In the list on the form |
| [F-057](f-products-and-forecast.md#f-057) | Reordering Min Qty `product.product.reordering_min_qty` | Product Variants › Reordering Rules | In the list on the form |
| [F-077](f-products-and-forecast.md#f-077) | Nbr Moves In `product.template.nbr_moves_in` | Products › Moves History | A list, without the number of the last 12 months |
| [F-078](f-products-and-forecast.md#f-078) | Nbr Moves Out `product.template.nbr_moves_out` | Products › Moves History | A list, without the number of the last 12 months |
| [F-079](f-products-and-forecast.md#f-079) | Reordering Rules `product.template.nbr_reordering_rules` | Products › Reordering Rules | The list instead of a number |
| [F-085](f-products-and-forecast.md#f-085) | Reordering Max Qty `product.template.reordering_max_qty` | Products › Reordering Rules | In the list on the form |
| [F-086](f-products-and-forecast.md#f-086) | Reordering Min Qty `product.template.reordering_min_qty` | Products › Reordering Rules | In the list on the form |
| [G-006](g-lots-and-expiry.md#g-006) | `stock.lot.action_lot_open_transfers` | Lots & Serial Numbers › Traceability | The list of movements shows the transfer; no number of deliveries |
| [G-027](g-lots-and-expiry.md#g-027) | Transfers `stock.lot.delivery_count` | Lots & Serial Numbers › Traceability | No button on this form; the list is opened and filtered |

### <a id="dash"></a>Dashboards of Odoo (Warehouse Metrics, and the paid ones)

Later, when a customer needs it. 15 items: 8 different, 7 missing. EMS has pages of its own. The most useful charts are a topic of their own, in part 3B.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [E-173](e-stock-and-counts.md#e-173) | Warehouse Metrics: Available & Reserved Stock Quantity, by place and by product | Inventory Reporting (Stock Lines by Location, Stock Lines by Product / Location) | On hand; free and reserved are not split |
| [E-174](e-stock-and-counts.md#e-174) | Warehouse Metrics: Available & Reserved Stock Value, by place and by product | Product Variants › Stock Valuation | The value of each product; not by place, not split into free and reserved |
| [E-176](e-stock-and-counts.md#e-176) | Warehouse Metrics: Share reserved stock Qty | Inventory Reporting (Reserved Lines) | How many lines, not which share of the stock |
| [E-177](e-stock-and-counts.md#e-177) | Warehouse Metrics: Share reserved stock Value |   | A chart of Odoo's dashboard |
| [E-179](e-stock-and-counts.md#e-179) | Warehouse Metrics: filter by warehouse, place, category, product, lot | Inventory Reporting | The page has no filter |
| [P-049](p-paid-parts.md#p-049) | Operation analysis: Avg Lead Time | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |
| [P-052](p-paid-parts.md#p-052) | Operation analysis: Internal lead time | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |
| [P-054](p-paid-parts.md#p-054) | Operation analysis: On Time Operations | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |
| [P-055](p-paid-parts.md#p-055) | Operation analysis: On Time rate by Demand | Inventory Operations, Inventory Reporting | A chart of Odoo's dashboard |
| [P-056](p-paid-parts.md#p-056) | Operation analysis: Qty scrapped product by category | Inventory Reporting (Scrap Quantities by Product / Unit) | By product |
| [P-057](p-paid-parts.md#p-057) | Operation analysis: Quantity of stock adjustments by category | Inventory Reporting (Adjustment Lines) | Only how many lines |
| [P-058](p-paid-parts.md#p-058) | Operation analysis: Transfer count by responsible and operation | Inventory Operations (Transfers by Operation Type) | Not by person |
| [P-059](p-paid-parts.md#p-059) | Operation analysis: Weekly Stock Moves Lines by operation | Inventory Reporting (Movement Lines by Week) | By week, not split by operation type |
| [P-085](p-paid-parts.md#p-085) | Warehouse Daily Operations: open receipts, deliveries and internal transfers, late ones | Inventory Operations | Same numbers, laid out differently |
| [P-086](p-paid-parts.md#p-086) | Warehouse Daily Operations: transfers without a person responsible, the next 7 days | Inventory Operations | A chart of Odoo's dashboard |

### <a id="packlist"></a>A list of the packages of a transfer

Later, when a customer needs it. 10 items: 9 different, 1 missing. The packages stand on the lines.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-061](c-transfers.md#c-061) | Packages `stock.picking.action_see_package_histories` | Package History › Package History | No button on the transfer; the history is looked up by package |
| [C-062](c-transfers.md#c-062) | Packages `stock.picking.action_see_packages` | Transfers › Detailed Operations | The packages stand on the lines; no list of the packages of a transfer |
| [C-170](c-transfers.md#c-170) | Packages `stock.move.package_ids` | Stock Moves › Detailed Operations | The packages stand on the lines, there is no list of them |
| [D-019](d-batches-and-waves.md#d-019) | Packages `stock.picking.batch.action_see_packages` | Batch Transfers › Detailed Operations | The packages stand on the lines; no list of the packages of a batch |
| [H-008](h-places-and-packages.md#h-008) | list of stock.package `stock_package_view_list_editable` | Transfers › Detailed Operations | No list of its own with the packages of a transfer |
| [H-022](h-places-and-packages.md#h-022) | Put in Pack `stock.package.action_put_in_pack` | Transfers › Put In Pack; Packages › Container | A second press puts the packages into a container; no list of packages to tick |
| [H-023](h-places-and-packages.md#h-023) | Remove `stock.package.action_remove_package` | Stock Move Lines › Delete Line; Destination Package | Line by line, not a whole package at once |
| [H-074](h-places-and-packages.md#h-074) | JSON data for popover widget `stock.package.json_popover` | Packages | The warning that the lines of a package go to several places |
| [H-075](h-places-and-packages.md#h-075) | Destination location `stock.package.location_dest_id` | Stock Move Lines › To | On the lines |
| [H-080](h-places-and-packages.md#h-080) | Destination Container `stock.package.package_dest_id` | Packages › Container | Kept, hidden |

### <a id="packdest"></a>Put In Pack when the goods go to different places

Later, when a customer needs it. 9 items: 9 different. EMS takes the first place and says so.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [D-018](d-batches-and-waves.md#d-018) | Put in Pack `stock.picking.batch.action_put_in_pack` | Batch Transfers › Put In Pack | Does not ask for the package type |
| [H-009](h-places-and-packages.md#h-009) | form of stock.package.destination `stock_package_destination_form_view` | Transfers › Put In Pack | Goods for different places: the first place is taken and a card says so |
| [H-026](h-places-and-packages.md#h-026) | Confirm `stock.package.destination.action_done` | Transfers › Put In Pack | The place is not asked |
| [H-086](h-places-and-packages.md#h-086) | Destination location `stock.package.destination.location_dest_id` | Stock Move Lines › To | The place of each line is set in the list before packing |
| [H-087](h-places-and-packages.md#h-087) | Products `stock.package.destination.move_line_ids` | Stock Move Lines › To | The place of each line is set in the list before packing |
| [H-088](h-places-and-packages.md#h-088) | Location Dest `stock.package.destination/move_line_ids.location_dest_id` | Stock Move Lines › To | The place of each line is set in the list before packing |
| [H-089](h-places-and-packages.md#h-089) | Lot `stock.package.destination/move_line_ids.lot_id` | Stock Move Lines › To | The place of each line is set in the list before packing |
| [H-090](h-places-and-packages.md#h-090) | Product `stock.package.destination/move_line_ids.product_id` | Stock Move Lines › To | The place of each line is set in the list before packing |
| [H-091](h-places-and-packages.md#h-091) | Quantity `stock.package.destination/move_line_ids.quantity` | Stock Move Lines › To | The place of each line is set in the list before packing |

### <a id="smallfields"></a>Small fields

Later, when a customer needs it. 9 items: 5 different, 4 missing. For example the unit of a capacity, the routes of the parent category.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-207](c-transfers.md#c-207) | Picking Partner `stock.move.line.picking_partner_id` | Stock Move Lines › Transfer | No column with the contact in the list |
| [C-230](c-transfers.md#c-230) | Destination `stock.picking.destination_country_code` | Transfers | A column of the list |
| [C-260](c-transfers.md#c-260) | Zip `stock.picking.zip` | Transfers | A column of the list |
| [F-032](f-products-and-forecast.md#f-032) | Parent Routes `product.category.parent_route_ids` | Product Categories › Routes | The routes of the parent categories are used, but not shown on the category |
| [F-088](f-products-and-forecast.md#f-088) | Category Routes `product.template.route_from_categ_ids` | Product Categories › Routes | The routes of the category are used, but not shown on the product |
| [G-049](g-lots-and-expiry.md#g-049) | You can only move a lot/serial to a new location if it exists in a single location. | Stock › Relocate | A lot has no field Location to change; its stock line is relocated |
| [H-110](h-places-and-packages.md#h-110) | Sequence `stock.package.type.sequence` | Package Types | The first type of the list is Odoo's default |
| [H-142](h-places-and-packages.md#h-142) | Product Uom `stock.storage.category.capacity.product_uom_id` | Storage Capacity Lines | The unit of the product is not shown |
| [I-054](i-routes-and-replenishment.md#i-054) | Unity of measure `product.replenish.product_uom_id` | Product Variants › Replenish | In the unit of the product, no other unit can be chosen |

### <a id="wavelist"></a>Waves from ticked lines

Later, when a customer needs it. 8 items: 6 different, 2 missing. In EMS the batch is made first, then its lines are chosen.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-047](c-transfers.md#c-047) | Add to Wave `stock.move.line.action_open_add_to_wave` | Batch Transfers › Select Wave Operations, Add to Wave | The lines are chosen on the batch, not ticked in the list of lines |
| [C-192](c-transfers.md#c-192) | Batch `stock.move.line.batch_id` | Stock Move Lines › Transfer | No column with the batch in the list |
| [C-193](c-transfers.md#c-193) | Carrier name `stock.move.line.carrier_id` | Stock Move Lines | The lines are chosen on the batch |
| [C-197](c-transfers.md#c-197) | Destination Country Code `stock.move.line.destination_country_code` | Stock Move Lines | The lines are chosen on the batch |
| [D-021](d-batches-and-waves.md#d-021) | Prepare Wave `stock.picking.batch.stock_picking_batch.action_prepare_wave` | Batch Transfers › Select Wave Operations, Add to Wave | A new batch first, then the lines |
| [D-049](d-batches-and-waves.md#d-049) | Mode `stock.add.to.wave.mode` | Batch Transfers › Select Wave Operations, Add to Wave | The batch is made first, with its person |
| [D-050](d-batches-and-waves.md#d-050) | Responsible `stock.add.to.wave.user_id` | Batch Transfers › Select Wave Operations, Add to Wave | The batch is made first, with its person |
| [D-051](d-batches-and-waves.md#d-051) | Wave Transfer `stock.add.to.wave.wave_id` | Batch Transfers › Select Wave Operations, Add to Wave | The batch is made first, with its person |

### <a id="smallprints"></a>Small prints

Later, when a customer needs it. 5 items: 5 different. The same labels are printed from another place, or as a page instead of ZPL.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [N-086](n-prints-and-rights.md#n-086) | Package Barcode with Contents `action_report_package_history_barcode` | Packages › Package Contents (print) | From the package, not from its history |
| [N-087](n-prints-and-rights.md#n-087) | Package Barcode (PDF) `action_report_package_history_barcode_small` | Packages › Package Label (print) | From the package, not from its history |
| [N-088](n-prints-and-rights.md#n-088) | Package Barcode (ZPL) `label_package_history_template` | Packages › ZPL File | From the package, not from its history |
| [N-094](n-prints-and-rights.md#n-094) | Batch Transfer `action_report_picking_batch` | Batch Transfers › Batch Transfer (print) | One list of all lines; Odoo makes a block for each pair of places |
| [N-096](n-prints-and-rights.md#n-096) | Operation type (ZPL) `label_picking_type` | Operation Types › Operation Type Barcode (print) | As a page, not as ZPL |

### <a id="cardviews"></a>Card views and the calendar of all batches

Later, when a customer needs it. 4 items: 4 different. Lists, boards and the calendar of the docks do the same.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [D-005](d-batches-and-waves.md#d-005) | calendar of stock.picking.batch `stock_picking_batch_calendar` | Batch Transfers › Dispatch Calendar | Open batches of operation types with Dispatch Management only; Odoo shows every batch |
| [E-018](e-stock-and-counts.md#e-018) | kanban of stock.scrap `stock_scrap_view_kanban` | Scrap › Scrap Status Board | A board by status instead of cards |
| [G-002](g-lots-and-expiry.md#g-002) | kanban of stock.lot `view_production_lot_kanban` | Operation Deck › Products › Lots / Serial Numbers (cards) | No card view on the worksheet |
| [K-003](k-valuation.md#k-003) | kanban of stock.landed.cost `stock_landed_cost_view_kanban` | Landed Costs | Tables only |

### <a id="uompackage"></a>Package type and routes of a packaging

Later, when a customer needs it. 3 items: 3 missing. The type of a package is chosen when it is packed.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-291](c-transfers.md#c-291) | A new package takes the type of the packaging | Transfers › Put In Pack | Without a chosen type a new package has none |
| [F-104](f-products-and-forecast.md#f-104) | Package Type `uom.uom.package_type_id` | Units & Packagings | The package type of a packaging |
| [F-106](f-products-and-forecast.md#f-106) | Routes `uom.uom.route_ids` | Units & Packagings | The routes that come from it |

### <a id="batchcharts"></a>Charts of batches

Later, when a customer needs it. 2 items: 2 missing. Only useful with many batches a day.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [D-006](d-batches-and-waves.md#d-006) | graph of stock.picking.batch `stock_picking_batch_graph` | Batch Transfers | No chart of batches |
| [D-007](d-batches-and-waves.md#d-007) | pivot of stock.picking.batch `stock_picking_batch_pivot` | Batch Transfers | No table of batches by day, dock or vehicle |

### <a id="zplsizes"></a>Label sizes in the window, and a preview

Later, when a customer needs it. 2 items: 1 different, 1 missing. All sizes can be printed already, from Label Prints.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-040](f-products-and-forecast.md#f-040) | ZPL Preview `product.label.layout.zpl_preview` | Transfers › Print Labels | A picture of the label before it is printed |
| [F-041](f-products-and-forecast.md#f-041) | ZPL Template `product.label.layout.zpl_template` | Label Prints › ZPL Template | All sizes on the form Label Prints; the window of a transfer offers ZPL with and without price only |

### <a id="emptyloc"></a>List of empty places

Later, when a customer needs it. 2 items: 2 missing. A location does not know its quantity yet.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-032](h-places-and-packages.md#h-032) | Empty Locations `stock.location.empty_location` | Locations | Empty places cannot be listed: a location does not know its quantity |
| [H-060](h-places-and-packages.md#h-060) | Is Empty `stock.location.is_empty` | Locations | Empty places cannot be listed |

### <a id="favorites"></a>Favourite operation types

Later, when a customer needs it. 2 items: 2 missing. Only useful with many operation types.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [B-016](b-operation-types.md#b-016) | Favorites `stock.picking.type.favorites` | Operation Types | A star for one's own operation types |
| [B-054](b-operation-types.md#b-054) | Show Operation in Overview `stock.picking.type.is_favorite` | Operation Types | A star for one's own operation types |

### <a id="productplaces"></a>A production or loss place for one product

Later, when a customer needs it. 2 items: 2 missing. Rare: normally all products share one place.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [F-081](f-products-and-forecast.md#f-081) | Inventory Location `product.template.property_stock_inventory` | Products | Another inventory loss place for one product |
| [F-082](f-products-and-forecast.md#f-082) | Production Location `product.template.property_stock_production` | Products | Another production place for one product |

### <a id="carrierroutes"></a>A route chosen by the delivery method

Later, when a customer needs it. 2 items: 2 missing. Only where the goods of one courier leave another way than the rest.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [I-086](i-routes-and-replenishment.md#i-086) | Shipping Methods `stock.route.shipping_selectable` | Routes; Delivery Methods | A route chosen by the delivery method |
| [J-042](j-delivery-methods.md#j-042) | Routes `delivery.carrier.route_ids` | Delivery Methods | A route chosen by the delivery method |

### <a id="numbering"></a>A number series for each operation type

Later, when a customer needs it. 1 item: 1 different. The number of a transfer stays unique, it only has gaps within one type. A change would touch every module that makes transfers.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [B-068](b-operation-types.md#b-068) | Reference Sequence `stock.picking.type.sequence_id` | Operation Types › Sequence Prefix; Transfers › Reference | One counter for all operation types: WH/OUT/06309 is followed by XVQ/OUT/06310. In Odoo each operation type counts by itself |

### <a id="addpackages"></a>A window that adds whole packages from the stock

Later, when a customer needs it. 1 item: 1 different. The scan screen does it.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-005](h-places-and-packages.md#h-005) | list of stock.package `stock_package_view_add_list` | Transfers › Put In Pack (Package); Barcode | No window that adds whole packages of the stock to a transfer; the scan screen moves a whole package |

### <a id="pickfrom"></a>Choose one stock line instead of place, lot, package and owner

Later, when a customer needs it. 1 item: 1 different. The same result with four fields instead of one.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-211](c-transfers.md#c-211) | Pick From `stock.move.line.quant_id` | Stock Move Lines › From, Lot/Serial Number, Source Package, Owner | Place, lot, package and owner are chosen one by one instead of one stock line (Pick From) |

### <a id="packlabel"></a>Label with the barcode of a pack

Later, when a customer needs it. 1 item: 1 missing. Only for a company that puts its own barcode on its boxes.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [N-078](n-prints-and-rights.md#n-078) | Packaging Barcodes (ZPL) `label_packaging_barcode` | Units & Packagings › Packaging Barcodes | A label with the barcode of a pack (ZPL) |

### <a id="pack-qr"></a>QR code with all numbers of a package

Later, when a customer needs it. 1 item: 1 missing. Only for a customer who reads a whole box with one code.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-055](a-menus-and-settings.md#a-055) | `full_traceability.barcode_separator` |   | The QR code with all serial numbers of a package is not made |

### <a id="overview"></a>Overview with a card and counts for each operation type

Leave as it is. 25 items: 23 different, 2 missing. It is on the Operation Deck, built by hong (Travis).

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-036](a-menus-and-settings.md#a-036) | Inventory › Overview `stock_picking_type_menu` | Operation Deck › Inventory › Overview; Operation Types › Operation Overview; Inventory Operations | The board with counts for each operation type is on the Operation Deck (built by hong (Travis)); the own view shows cards without counts |
| [B-001](b-operation-types.md#b-001) | kanban of stock.picking.type `stock:stock_picking_type_kanban` | Operation Deck › Overview; Inventory Operations; Operation Types › Operation Overview | See menu Overview |
| [B-004](b-operation-types.md#b-004) | New `stock.picking.type.%(action_picking_form)d` | Operation Deck › Overview; Inventory Operations (New Transfer) | The operation type is chosen on the form |
| [B-005](b-operation-types.md#b-005) | Configuration `stock.picking.type.?Configuration` | Operation Types › form | On the Operation Deck |
| [B-006](b-operation-types.md#b-006) | Prepare Batch `stock.picking.type.action_batch` | Batch Transfers › Batches by Dock, Batches by Vehicle, Dock Dispatching, Dispatch Calendar | Views on the worksheet, without numbers for each operation type |
| [B-007](b-operation-types.md#b-007) | Waves `stock.picking.type.action_wave` | Batch Transfers › Wave Transfers | On the Operation Deck |
| [B-008](b-operation-types.md#b-008) | Back Orders `stock.picking.type.get_action_picking_tree_backorder` | Operation Deck › Overview; Inventory Operations; Transfers › Backorders | On the Operation Deck |
| [B-009](b-operation-types.md#b-009) | Late `stock.picking.type.get_action_picking_tree_late` | Operation Deck › Overview; Inventory Operations; Transfers › Late Transfers | On the Operation Deck |
| [B-010](b-operation-types.md#b-010) | Ready `stock.picking.type.get_action_picking_tree_ready` | Operation Deck › Overview; Inventory Operations; Transfers › Ready Transfers | On the Operation Deck |
| [B-011](b-operation-types.md#b-011) | Waiting `stock.picking.type.get_action_picking_tree_waiting` | Operation Deck › Overview; Inventory Operations; Transfers › Waiting Transfers | On the Operation Deck |
| [B-012](b-operation-types.md#b-012) | Reporting `stock.picking.type.get_action_picking_type_moves_analysis` | Inventory Reporting (page); Operation Deck › Moves Analysis | On the Operation Deck |
| [B-013](b-operation-types.md#b-013) | Operations `stock.picking.type.get_action_picking_type_ready_moves` | Stock Moves › Moves Analysis — List (quick filters Operation Type, Status) | On the Operation Deck |
| [B-014](b-operation-types.md#b-014) | All `stock.picking.type.get_stock_picking_action_picking_type` | Operation Deck › Overview; Transfers › All Transfers (quick filter Operation Type) | On the Operation Deck |
| [B-015](b-operation-types.md#b-015) | Prepare Wave `stock.picking.type.stock_picking_batch.action_prepare_wave_for_picking_type` | Batch Transfers › Select Wave Operations | On the Operation Deck |
| [B-040](b-operation-types.md#b-040) | Color `stock.picking.type.color` | Operation Types | A colour of its own on the overview |
| [B-042](b-operation-types.md#b-042) | Count Move Ready `stock.picking.type.count_move_ready` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-043](b-operation-types.md#b-043) | Count Picking Backorders `stock.picking.type.count_picking_backorders` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-044](b-operation-types.md#b-044) | Count Picking Batch `stock.picking.type.count_picking_batch` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-045](b-operation-types.md#b-045) | Count Picking Late `stock.picking.type.count_picking_late` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-046](b-operation-types.md#b-046) | Count Picking Ready `stock.picking.type.count_picking_ready` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-047](b-operation-types.md#b-047) | Count Picking Waiting `stock.picking.type.count_picking_waiting` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-048](b-operation-types.md#b-048) | Count Picking Wave `stock.picking.type.count_picking_wave` | Operation Deck › Overview; Inventory Operations | On the Operation Deck |
| [B-055](b-operation-types.md#b-055) | Kanban Dashboard Graph `stock.picking.type.kanban_dashboard_graph` | Operation Deck › Overview | On the Operation Deck |
| [B-066](b-operation-types.md#b-066) | Sequence `stock.picking.type.sequence` | Operation Types | The order of the operation types on the overview |
| [C-018](c-transfers.md#c-018) | list of stock.move.line `view_move_line_tree_detailed` | Stock Move Lines › Moves History, Completed Moves | No list of the detailed lines of one operation type |

### <a id="pivots"></a>Free pivot tables and graphs

Leave as it is. 5 items: 5 different. Ready-made tables and charts; free ones on the Operation Deck.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-008](c-transfers.md#c-008) | graph of stock.move `view_move_graph` | Inventory Reporting (page); Operation Deck › Moves Analysis (graph) | Ready-made charts; free graphs only on the Operation Deck |
| [C-010](c-transfers.md#c-010) | pivot of stock.move `view_move_pivot` | Inventory Reporting › Moves Analysis; Operation Deck › Moves Analysis (pivot) | Ready-made tables; free pivoting only on the Operation Deck |
| [C-022](c-transfers.md#c-022) | pivot of stock.move.line `view_stock_move_line_pivot` | Inventory Reporting (page); Operation Deck › Moves History (pivot) | Ready-made tables; free pivoting only on the Operation Deck |
| [E-007](e-stock-and-counts.md#e-007) | graph of stock.quant `stock_quant_view_graph` | Inventory Reporting › On Hand by Location | A ready-made chart |
| [E-010](e-stock-and-counts.md#e-010) | pivot of stock.quant `view_stock_quant_pivot` | Inventory Reporting › On Hand by Product / Location; Operation Deck › Locations (pivot) | A ready-made table; free pivoting only on the Operation Deck |

### <a id="returnlines"></a>The window in which the lines of a return are chosen

Leave as it is. 5 items: 4 different, 1 missing. The return opens as a draft and is changed there; the same result with one window less.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-032](c-transfers.md#c-032) | form of stock.return.picking `view_stock_return_picking_form` | Transfers › Create Return | No window: the return opens as a draft with the whole quantity |
| [C-078](c-transfers.md#c-078) | Return `stock.return.picking.action_create_returns` | Transfers › Create Return | Stays a draft until somebody confirms it; Odoo confirms and reserves it at once |
| [C-079](c-transfers.md#c-079) | Return All `stock.return.picking.action_create_returns_all` | Transfers › Return All | Stays a draft until somebody confirms it; Odoo confirms and reserves it at once |
| [C-269](c-transfers.md#c-269) | Product Return Moves `stock.return.picking.product_return_moves` | Transfers › Create Return (Operations) | The return opens as a draft transfer, its lines are changed there |
| [C-270](c-transfers.md#c-270) | To Refund `stock.return.picking.to_refund` | Transfers › Create Return | Developer mode only in Odoo: do not lower the delivered quantity of the order |

### <a id="references"></a>Transfers and orders of a reference

Leave as it is. 3 items: 3 different. They are found through the operations.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-266](c-transfers.md#c-266) | Transfers `stock.reference.picking_ids` | Stock References › Stock Moves | Through the moves |
| [C-267](c-transfers.md#c-267) | Purchases `stock.reference.purchase_ids` | Stock References › Stock Moves | Through the moves |
| [C-268](c-transfers.md#c-268) | Sales `stock.reference.sale_ids` | Stock References › Stock Moves | Through the moves |

### <a id="dropviews"></a>A list of its own for dropships

Leave as it is. 2 items: 2 different. On the Operation Deck, and by a filter.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-001](a-menus-and-settings.md#a-001) | Inventory › Operations › Transfers › Dropships `dropship_picking` | Operation Deck › Inventory › Operations › Transfers › Dropships; Transfers › All Transfers (filter Operation Type) | No view of its own on the worksheet Transfers |
| [C-111](c-transfers.md#c-111) | Dropships `stock.picking.dropships` | Operation Deck › Dropships; Transfers › All Transfers (quick filter Operation Type) | On the Operation Deck, and by a filter |

### <a id="packlines"></a>Pack the lines that are ticked

Leave as it is. 1 item: 1 different. The lines are chosen with Picked.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-048](c-transfers.md#c-048) | Put in Pack `stock.move.line.action_put_in_pack` | Transfers › Put In Pack | The lines are chosen with Picked, not by ticking them in the list |

## No need: leave as it is

### <a id="switches"></a>Settings that switch a function on

Leave as it is. 33 items: 33 different. In EMS these functions are always on: less to set up. What decides is the product, the warehouse or the operation type.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-021](a-menus-and-settings.md#a-021) | Inventory › Configuration › Settings `menu_stock_general_settings` | Companies › Inventory; Operation Types; Settings | No single Settings page: company settings stand on the company, options of a type on the operation type, and functions are not switched on and off |
| [A-038](a-menus-and-settings.md#a-038) | Affect landed costs on reception operations and split them among products to update their cost price. `additional_cost_setting.module_stock_landed_costs` | Landed Costs | Always there, no switch |
| [A-053](a-menus-and-settings.md#a-053) | Shipping connectors allow to compute accurate shipping costs, print shipping labels and request carrier picking at your warehouse to ship to the … `delivery.module_delivery` | Delivery Methods | Always there, no switch |
| [A-054](a-menus-and-settings.md#a-054) | Track following dates on lots & serial numbers: best before, removal, end of life, alert. Such dates are set automatically at lot/serial number … `expiration_dates_serial_numbers.module_product_expiry` | Lots & Serial Numbers; Products (days) | Always there, no switch |
| [A-056](a-menus-and-settings.md#a-056) | `full_traceability.group_stock_lot_print_gs1` | Operation Types › GS1 Code on Lot Labels | An option of each operation type instead of one for the company |
| [A-057](a-menus-and-settings.md#a-057) | `full_traceability.group_stock_production_lot` | Lots & Serial Numbers; Products › Tracking | Always there, no switch |
| [A-059](a-menus-and-settings.md#a-059) | `group_lot_on_delivery_slip.group_lot_on_delivery_slip` | Transfers › Print › Delivery Slip | Lots are always on the slip, no switch |
| [A-062](a-menus-and-settings.md#a-062) | This adds a dropshipping route to apply on products in order to request your vendors to deliver to your customers. A product to dropship will … `module_stock_dropshipping` | Routes › Dropship | Always there, no switch |
| [A-063](a-menus-and-settings.md#a-063) | `owner_stored_products.group_stock_tracking_owner` | Transfers › Assign Owner; Stock › Owner | Always there, no switch |
| [A-064](a-menus-and-settings.md#a-064) | `process_operations_barcodes.module_stock_barcode` | Barcode (scan screen) | Always there, no switch. Paid module of Odoo, built as an own screen |
| [A-066](a-menus-and-settings.md#a-066) | `process_transfers.module_stock_picking_batch` | Batch Transfers | Always there, no switch |
| [A-068](a-menus-and-settings.md#a-068) | Put your products in packs (e.g. parcels, boxes) and track them `product_packs_tracking.group_stock_tracking_lot` | Packages; Transfers › Put In Pack | Always there, no switch |
| [A-071](a-menus-and-settings.md#a-071) | `reception_report.group_stock_reception_report` | Transfers › Allocation; Batch Transfers › Allocation | Always there, no switch. The option \*Show Allocation\* of an operation type works as in Odoo |
| [A-072](a-menus-and-settings.md#a-072) | This adds a Replenish On Order (MTO) route to apply on products in order to generate on-demand replenishment linked to your sales orders (for … `replenish_on_order` | Routes › Replenish on Order (MTO) | Always there, no switch |
| [A-075](a-menus-and-settings.md#a-075) | `signature_delivery_orders.group_stock_sign_delivery` | Transfers › Sign, Signature | Always there, no switch |
| [A-076](a-menus-and-settings.md#a-076) | `stock_fleet.module_stock_fleet` | Batch Transfers › Dock, Vehicle, Vehicle Category; Operation Types › Dispatch Management | Always there; the option stands on the operation type |
| [A-081](a-menus-and-settings.md#a-081) | Store products in specific locations of your warehouse (e.g. bins, racks) and to track inventory accordingly. `track_product_location.group_stock_multi_locations` | Locations | Always there, no switch |
| [A-082](a-menus-and-settings.md#a-082) | Add and customize route operations to process product moves in your warehouse(s): e.g. unload > quality control > stock for incoming products, pick > … `use_own_routes.group_stock_adv_location` | Routes; Stock Rules | Always there, no switch |
| [A-084](a-menus-and-settings.md#a-084) | `warning_info.group_warning_stock` | Transfers › Picking Instructions; Contacts › Message for Stock Picking | Always there, no switch |
| [A-085](a-menus-and-settings.md#a-085) | You have product(s) in stock that have lot/serial number tracking enabled. Switch off tracking on all the products before switching off this setting. | always on | There is no switch that could be taken off |
| [A-086](a-menus-and-settings.md#a-086) | You can't deactivate the multi-location if you have more than once warehouse by company | always on | There is no switch that could be taken off |
| [N-001](n-prints-and-rights.md#n-001) | Manage Push and Pull inventory flows `group_adv_location` | always on | No switch |
| [N-003](n-prints-and-rights.md#n-003) | Display Serial & Lot Number in Delivery Slips `group_lot_on_delivery_slip` | always on | Lots always stand on the delivery slip |
| [N-005](n-prints-and-rights.md#n-005) | Manage Lots / Serial Numbers `group_production_lot` | Products › Tracking | No switch: decided on each product |
| [N-006](n-prints-and-rights.md#n-006) | Use Reception Report `group_reception_report` | Operation Types › Show Allocation | For each operation type |
| [N-007](n-prints-and-rights.md#n-007) | Print GS1 Barcodes for Lot & Serial Numbers `group_stock_lot_print_gs1` | Operation Types › GS1 Code on Lot Labels | For each operation type, not for the company |
| [N-009](n-prints-and-rights.md#n-009) | Manage Multiple Stock Locations `group_stock_multi_locations` | always on | No switch: every company sees locations |
| [N-010](n-prints-and-rights.md#n-010) | Manage Multiple Warehouses `group_stock_multi_warehouses` | always on | No switch |
| [N-011](n-prints-and-rights.md#n-011) | Require a signature on your delivery orders `group_stock_sign_delivery` | always on | Sign can be pressed on every delivery, it is never demanded |
| [N-013](n-prints-and-rights.md#n-013) | Manage Packages `group_tracking_lot` | always on | No switch |
| [N-014](n-prints-and-rights.md#n-014) | Manage Different Stock Owners `group_tracking_owner` | always on | No switch |
| [N-015](n-prints-and-rights.md#n-015) | A warning can be set on a partner (Stock) `group_warning_stock` | always on | No switch: a text on the contact is shown |
| [P-036](p-paid-parts.md#p-036) | Count Entire Locations: a switch that lists everything in the place | Barcode › Scan Screen | Always so: the place shows all its lines, and what was not scanned can be set to 0 |

### <a id="cards"></a>Dialogs

Leave as it is. 22 items: 19 different, 3 missing. A card on the screen and a second button instead of a dialog: a workflow of HAP shows a card or opens a page, it has no window that asks and waits for the answer.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-002](c-transfers.md#c-002) | form of expiry.picking.confirmation `confirm_expiry_view` | Transfers › Accept Expired Lots | A tick on the transfer and a card instead of a dialog |
| [C-005](c-transfers.md#c-005) | form of stock.backorder.confirmation `view_backorder_confirmation` | Transfers › Create Backorder, No Backorder | Two buttons and a card on the screen instead of a dialog |
| [C-038](c-transfers.md#c-038) | Proceed except expired `expiry.picking.confirmation.process_no_expired` | Transfers | The quantity of the expired lines is set to 0 by hand |
| [C-146](c-transfers.md#c-146) | Description `expiry.picking.confirmation.description` | Transfers › Stock Validation Message, Accept Expired Lots | A message that names the lots, then a tick |
| [C-147](c-transfers.md#c-147) | Lot `expiry.picking.confirmation.lot_ids` | Transfers › Stock Validation Message, Accept Expired Lots | A message that names the lots, then a tick |
| [C-148](c-transfers.md#c-148) | Name `expiry.picking.confirmation/lot_ids.name` | Transfers › Stock Validation Message, Accept Expired Lots | A message that names the lots, then a tick |
| [C-149](c-transfers.md#c-149) | Product `expiry.picking.confirmation/lot_ids.product_id` | Transfers › Stock Validation Message, Accept Expired Lots | A message that names the lots, then a tick |
| [D-074](d-batches-and-waves.md#d-074) | Description `stock.picking.to.batch.description` | Batch Transfers › Description | Typed on the batch afterwards |
| [D-075](d-batches-and-waves.md#d-075) | Draft `stock.picking.to.batch.is_create_draft` | Transfers › Add to Batch | The new batch is started at once |
| [D-077](d-batches-and-waves.md#d-077) | Responsible `stock.picking.to.batch.user_id` | Batch Transfers › Responsible | Chosen on the batch afterwards |
| [E-003](e-stock-and-counts.md#e-003) | form of stock.inventory.warning `inventory_warning_reset_view` | Stock › Clear | No question before the counts are taken away |
| [E-019](e-stock-and-counts.md#e-019) | form of stock.warn.insufficient.qty `stock_warn_insufficient_qty_form_view` | Scrap › Continue Scrap | A card and a second button instead of a dialog |
| [E-116](e-stock-and-counts.md#e-116) | Partial Package Names `stock.quant.relocate.partial_package_names` | Stock › Relocate | The warning that only a part of a package is moved |
| [E-138](e-stock-and-counts.md#e-138) | Location `stock.warn.insufficient.qty.location_id` | Scrap › Validation Message, Continue Scrap | A message with the quantity that is there, without the list of other places |
| [E-139](e-stock-and-counts.md#e-139) | Quant `stock.warn.insufficient.qty.quant_ids` | Scrap › Validation Message, Continue Scrap | A message with the quantity that is there, without the list of other places |
| [E-140](e-stock-and-counts.md#e-140) | Location `stock.warn.insufficient.qty.scrap.location_id` | Scrap › Validation Message, Continue Scrap | A card on the screen instead of a dialog |
| [E-141](e-stock-and-counts.md#e-141) | Product Uom Name `stock.warn.insufficient.qty.scrap.product_uom_name` | Scrap › Validation Message, Continue Scrap | A card on the screen instead of a dialog |
| [E-142](e-stock-and-counts.md#e-142) | Quantity `stock.warn.insufficient.qty.scrap.quantity` | Scrap › Validation Message, Continue Scrap | A card on the screen instead of a dialog |
| [E-143](e-stock-and-counts.md#e-143) | Location `stock.warn.insufficient.qty/quant_ids.location_id` | Scrap › Validation Message, Continue Scrap | A message with the quantity that is there, without the list of other places |
| [E-144](e-stock-and-counts.md#e-144) | Lot `stock.warn.insufficient.qty/quant_ids.lot_id` | Scrap › Validation Message, Continue Scrap | A message with the quantity that is there, without the list of other places |
| [E-145](e-stock-and-counts.md#e-145) | Quantity `stock.warn.insufficient.qty/quant_ids.quantity` | Scrap › Validation Message, Continue Scrap | A message with the quantity that is there, without the list of other places |
| [J-018](j-delivery-methods.md#j-018) | Invoicing Message `choose.delivery.carrier.invoicing_message` | Orders › Add Shipping | A sentence that says what will be charged |

### <a id="smallways"></a>Small differences in the way it works

Leave as it is. 19 items: 19 different. The result is the same or can be seen at once. One of them would be good to have as in Odoo: Check Availability is done by itself when a demand changes.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [B-053](b-operation-types.md#b-053) | dock_location_stock_picking_type_rel `stock.picking.type.dock_ids` | Operation Types › Docks | Places of other warehouses are offered too |
| [C-174](c-transfers.md#c-174) | Picked `stock.move.picked` | Stock Moves › Picked | Stays empty on operations that went out without it; Odoo ticks them at Validate. When it is taken off, wait five seconds before Validate |
| [C-180](c-transfers.md#c-180) | Unit `stock.move.product_uom` | Stock Moves › Unit | Offers the unit and the packagings of the product, not the units of vendor prices and bills of materials |
| [C-250](c-transfers.md#c-250) | Product Availability `stock.picking.products_availability` | Transfers › Product Availability | On the form, not in the list; an arrival on the same day counts as on time |
| [C-275](c-transfers.md#c-275) | A changed demand on a confirmed delivery | Stock Moves › Demand | The goods are reserved again at once; Odoo waits for Check Availability |
| [C-281](c-transfers.md#c-281) | Goods in transit between two warehouses keep lot and package | Transfers | Yes; but when the receipt was unreserved in between, it takes the oldest free ones |
| [C-289](c-transfers.md#c-289) | What was ordered for one order waits for it | Transfers | When only a part has arrived, the rest may be taken from free stock |
| [C-312](c-transfers.md#c-312) | What was not done leaves the transfer for the backorder | Transfers › Create Backorder | An operation with nothing done also stays on the done transfer, as cancelled |
| [D-078](d-batches-and-waves.md#d-078) | A batch is posted as a whole or not at all | Batch Transfers › Validate | When one transfer is refused, the others are posted and a card names the one |
| [G-005](g-lots-and-expiry.md#g-005) | Location `stock.lot.action_lot_open_quants` | Lots & Serial Numbers › Location | The list also names customers and vendors, not only our own places |
| [H-076](h-places-and-packages.md#h-076) | Location `stock.package.location_id` | Packages › Location | Read-only: Relocate moves the goods |
| [H-171](h-places-and-packages.md#h-171) | The weight of a package follows its lines | Packages › Weight | Worked out at Put In Pack and at Validate; a quantity changed by hand in between counts after Validate |
| [I-058](i-routes-and-replenishment.md#i-058) | Warehouse `product.replenish.warehouse_id` | Product Variants › Replenish (Warehouse) | Opens empty; left empty, the usual warehouse is taken |
| [I-103](i-routes-and-replenishment.md#i-103) | Push Applicability `stock.rule.push_domain` | Stock Rules › Push Applicability | A condition is typed; Odoo has a builder in which it is chosen |
| [I-131](i-routes-and-replenishment.md#i-131) | Archiving a route archives its rules | Routes › Archive | All its rules go along; Odoo leaves out those whose destination is archived |
| [I-133](i-routes-and-replenishment.md#i-133) | Automatic No Step Added: the goods go on without a transfer of their own | Stock Rules › Automatic Move | A second rule of this kind behind the first, or one that stands on a place above the destination, makes a normal transfer; putaway rules are not followed at the new place |
| [I-141](i-routes-and-replenishment.md#i-141) | What is missing is ordered for exactly this order (Replenish on Order) | Routes › Replenish on Order (MTO) | Every delivery has its own line on the request for quotation. When nothing can be ordered, the goods come from stock and the order says so. Parts of manufacturing orders do not use it |
| [I-144](i-routes-and-replenishment.md#i-144) | Missing goods without a rule are suggested | Reordering Rules | Worked out when an operation starts to wait, when one is cancelled, and every morning at 05:10; Odoo does it each time the list is opened |
| [J-058](j-delivery-methods.md#j-058) | Only the delivery methods that fit are offered | Orders › Add Shipping | All are offered; one that does not fit is refused, with the reason |

### <a id="devmode"></a>Fields that Odoo shows only in developer mode

Leave as it is. 17 items: 16 different, 1 missing. Not for the user of Odoo either.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-149](h-places-and-packages.md#h-149) | In Type `stock.warehouse.in_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-150](h-places-and-packages.md#h-150) | Internal Type `stock.warehouse.int_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-151](h-places-and-packages.md#h-151) | Location Stock `stock.warehouse.lot_stock_id` | Locations | Kept, hidden in EMS; Odoo's list shows it |
| [H-153](h-places-and-packages.md#h-153) | Out Type `stock.warehouse.out_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-154](h-places-and-packages.md#h-154) | Pack Type `stock.warehouse.pack_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-156](h-places-and-packages.md#h-156) | Pick Type `stock.warehouse.pick_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-157](h-places-and-packages.md#h-157) | Quality Control Type `stock.warehouse.qc_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-161](h-places-and-packages.md#h-161) | Storage Type `stock.warehouse.store_type_id` | Operation Types › Warehouse | Developer mode only in Odoo; in EMS the list of operation types |
| [H-162](h-places-and-packages.md#h-162) | Warehouse view location `stock.warehouse.view_location_id` | Locations | Developer mode only in Odoo; kept, hidden in EMS |
| [H-163](h-places-and-packages.md#h-163) | Input Location `stock.warehouse.wh_input_stock_loc_id` | Locations | Developer mode only in Odoo; kept, hidden in EMS |
| [H-164](h-places-and-packages.md#h-164) | Output Location `stock.warehouse.wh_output_stock_loc_id` | Locations | Developer mode only in Odoo; kept, hidden in EMS |
| [H-165](h-places-and-packages.md#h-165) | Packing Location `stock.warehouse.wh_pack_stock_loc_id` | Locations | Developer mode only in Odoo; kept, hidden in EMS |
| [H-166](h-places-and-packages.md#h-166) | Quality Control Location `stock.warehouse.wh_qc_stock_loc_id` | Locations | Developer mode only in Odoo; kept, hidden in EMS |
| [I-087](i-routes-and-replenishment.md#i-087) | Supplied Warehouse `stock.route.supplied_wh_id` | Routes › Route | Developer mode only in Odoo; in EMS the name of the route says it |
| [I-094](i-routes-and-replenishment.md#i-094) | Destination location origin from rule `stock.rule.location_dest_from_rule` | Stock Rules › Destination Location | Developer mode only in Odoo; no such tick, the workflow decides the destination from the rule and the operation type |
| [I-107](i-routes-and-replenishment.md#i-107) | Warehouse `stock.rule.warehouse_id` | Stock Rules | Developer mode only in Odoo; kept, hidden in EMS |
| [L-023](l-sales-and-purchase.md#l-023) | Propagate Cancel `purchase.order.propagate_cancel` | Purchase Order Lines | Developer mode only in Odoo |

### <a id="courier-abroad"></a>Couriers of other countries

Leave as it is. 13 items: 13 missing. USA, Belgium, France, India, Australia and others.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-041](a-menus-and-settings.md#a-041) | `compute_shipping_costs_bpost.module_delivery_bpost` |   | Only for Belgium |
| [A-043](a-menus-and-settings.md#a-043) | `compute_shipping_costs_easypost.module_delivery_easypost` |   | Service for North America |
| [A-046](a-menus-and-settings.md#a-046) | `compute_shipping_costs_sendcloud.module_delivery_sendcloud` |   | Service for Europe |
| [A-047](a-menus-and-settings.md#a-047) | `compute_shipping_costs_shiprocket.module_delivery_shiprocket` |   | Service for India |
| [A-048](a-menus-and-settings.md#a-048) | `compute_shipping_costs_starshipit.module_delivery_starshipit` |   | Service for Australia and New Zealand |
| [A-050](a-menus-and-settings.md#a-050) | `compute_shipping_costs_usps` |   | Only for the USA |
| [J-002](j-delivery-methods.md#j-002) | form of choose.delivery.carrier `delivery_mondialrelay:choose_delivery_carrier_view_form` |   | Parcel shops of Mondial Relay, France and neighbours |
| [J-019](j-delivery-methods.md#j-019) | Last Relay Selected `choose.delivery.carrier.mondialrelay_last_selected` | Orders › Add Shipping | A courier for France, Belgium, Spain … |
| [J-037](j-delivery-methods.md#j-037) | Brand Code `delivery.carrier.mondialrelay_brand` | Delivery Methods | A courier for France, Belgium, Spain … |
| [J-075](j-delivery-methods.md#j-075) | Please, choose a Parcel Point |   | For another country |
| [J-076](j-delivery-methods.md#j-076) | UserError(error) |   | For another country |
| [P-061](p-paid-parts.md#p-061) | Pickup points of the courier | Delivery Methods | Sendcloud, only from eight European countries |
| [P-080](p-paid-parts.md#p-080) | The address is checked by the courier | Contacts | UPS, only in the United States and Puerto Rico |

### <a id="smallplaces"></a>The same information in another place

Leave as it is. 12 items: 12 different. The information is there, in another place.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [A-011](a-menus-and-settings.md#a-011) | Inventory › Configuration › Delivery › menu_delivery_zip_prefix `menu_delivery_zip_prefix` | Delivery Methods › ZIP Prefixes | A text on the delivery method instead of a list of prefixes of its own |
| [A-031](a-menus-and-settings.md#a-031) | `sale_menu_action_delivery_carrier_form` | Delivery Methods | One place only, under Inventory › Warehouse Setup; no second menu in Sales |
| [C-161](c-transfers.md#c-161) | Inventory `stock.move.is_inventory` | Stock Move Lines › Inventory Adjustment History | In a view of its own |
| [C-173](c-transfers.md#c-173) | Partner `stock.move.partner_id` | Transfers › Contact | On the transfer |
| [C-203](c-transfers.md#c-203) | Source `stock.move.line.origin` | Transfers › Source Document | On the transfer |
| [C-216](c-transfers.md#c-216) | Scheduled Date `stock.move.line.scheduled_date` | Stock Moves › Scheduled Date | On the operation |
| [C-235](c-transfers.md#c-235) | Lot/Serial Number `stock.picking.lot_id` | Stock Move Lines › Moves History; Lots & Serial Numbers › Traceability | Transfers are found by lot through their lines |
| [C-249](c-transfers.md#c-249) | Product `stock.picking.product_id` | Stock Move Lines › Moves History (quick filter Product); Operation Deck › Transfers | Transfers are found by product through their lines |
| [D-059](d-batches-and-waves.md#d-059) | Stock moves `stock.picking.batch.move_ids` | Batch Transfers › Detailed Operations, Transfers | The operations are seen on each transfer |
| [E-095](e-stock-and-counts.md#e-095) | Inventoried Quantity `stock.quant.inventory_quantity_auto_apply` | Stock › Count, Apply | Two presses instead of typing over the quantity |
| [H-078](h-places-and-packages.md#h-078) | Owner `stock.package.owner_id` | Packages › Contents | The owner stands on the lines of the contents |
| [I-052](i-routes-and-replenishment.md#i-052) | Forecasted Quantity `product.replenish.forecasted_quantity` | Product Variants › Forecasted | On the form behind the window |

### <a id="othermessage"></a>Another way instead of a refusal

Leave as it is. 6 items: 6 different. In EMS the value follows by itself or cannot be typed, so there is mostly nothing to refuse.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-356](c-transfers.md#c-356) | unique(name, company_id) \| Reference must be unique per company! | Transfers › Reference | Comes from the number series of the operation type; a double is not checked |
| [H-191](h-places-and-packages.md#h-191) | Cannot remove the location of a non empty package | Packages › Location | The location of a package follows its goods and is not typed; Stock › Relocate moves it |
| [H-192](h-places-and-packages.md#h-192) | Cannot move an empty package | Packages › Location | The location of a package follows its goods and is not typed |
| [J-072](j-delivery-methods.md#j-072) | unique (name) \| Prefix already exists! | Delivery Methods › Zip Prefixes | A text on the method instead of a list of prefixes |
| [J-081](j-delivery-methods.md#j-081) | Your delivery method has no redirect on courier provider's website to track this order. | Transfers › Tracking URL | A link in the form; without one the field is empty and nothing is said |
| [L-069](l-sales-and-purchase.md#l-069) | Warning!: Do not forget to change the partner on the following delivery orders: %s | Orders › Delivery Address | No warning: the open deliveries take the new address by themselves |

### <a id="stricter"></a>EMS refuses more than Odoo

Leave as it is. 6 items: 6 different. On purpose.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-322](c-transfers.md#c-322) | You can not delete moves linked to another operation | Transfers › Operations | Nobody can delete an operation: delete is switched off on the worksheet and in the list on the transfer; a detailed line goes with Delete Line, a transfer with Cancel Transfer |
| [F-110](f-products-and-forecast.md#f-110) | Warning!: This product has been used in at least one inventory movement. It is not advised to change the Product Type since it can lead to inconsistencies. A better solution could be to … | Products › Product Type, Track Inventory | Locked while there is stock; Odoo only warns |
| [F-118](f-products-and-forecast.md#f-118) | As other units of measure (ex : %(problem_uom)s) than %(uom)s have already been used for this product, the change of unit of measure can not be done.If you want to change it, please archive … | Products › Unit | The unit is locked while there is stock or a sale; Odoo refuses only when another unit was used |
| [F-119](f-products-and-forecast.md#f-119) | As other units of measure (ex : %(problem_uom)s) than %(uom)s have already been used for this product, the change of unit of measure can not be done.If you want to change it, please archive … | Products › Unit | The unit is locked while there is stock or a sale; Odoo refuses only when another unit was used |
| [H-106](h-places-and-packages.md#h-106) | Package Type `stock.package.type.name` | Package Types › Package Type | A name can be used only once |
| [H-136](h-places-and-packages.md#h-136) | Storage Category `stock.storage.category.name` | Storage Categories › Storage Category | A name can be used only once |

### <a id="properties"></a>Properties: extra fields added by a user

Leave as it is. 6 items: 6 missing. In HAP an administrator adds a field.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-141](c-transfers.md#c-141) | Properties `stock.picking.group_by_picking_properties` | Transfers | An administrator adds a field in HAP |
| [C-244](c-transfers.md#c-244) | Properties `stock.picking.picking_properties` | Transfers | An administrator adds a field in HAP |
| [D-063](d-batches-and-waves.md#d-063) | Properties `stock.picking.batch.properties` | Batch Transfers | An administrator adds a field in HAP |
| [E-099](e-stock-and-counts.md#e-099) | Lot Properties `stock.quant.lot_properties` | Stock | An administrator adds a field in HAP |
| [G-020](g-lots-and-expiry.md#g-020) | Properties `stock.lot.group_by_lot_properties` | Lots & Serial Numbers | An administrator adds a field in HAP |
| [G-030](g-lots-and-expiry.md#g-030) | Properties `stock.lot.lot_properties` | Lots & Serial Numbers | An administrator adds a field in HAP |

### <a id="atvalidate"></a>Said at Validate, not while typing

Leave as it is. 4 items: 4 different. The mistake is stopped, only one step later.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-319](c-transfers.md#c-319) | Warning: Unavailable Serial numbers. Please correct the serial numbers encoded: %(serial_numbers_to_locations)s | Transfers › Validate | Said at Validate, not while typing |
| [C-336](c-transfers.md#c-336) | Warning: | Transfers › Validate | Said at Validate, not while typing |
| [C-337](c-transfers.md#c-337) | You can only process 1.0 %s of products with unique serial number. | Transfers › Validate | Said at Validate, not while typing |
| [E-167](e-stock-and-counts.md#e-167) | Warning: | Scrap › Confirm | Said at Confirm, not while typing |

### <a id="fixedlists"></a>Fixed lists (removal strategies)

Leave as it is. 3 items: 3 different. Nobody edits them in Odoo either.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [H-001](h-places-and-packages.md#h-001) | form of product.removal `view_removal` | Locations › Removal Strategy; Product Categories › Force Removal Strategy | The five strategies are a fixed list; Odoo has them as records nobody edits |
| [H-054](h-places-and-packages.md#h-054) | Method `product.removal.method` | Product Categories › Force Removal Strategy; Locations › Removal Strategy | A fixed list |
| [H-055](h-places-and-packages.md#h-055) | Name `product.removal.name` | Product Categories › Force Removal Strategy; Locations › Removal Strategy | A fixed list |

### <a id="decimals"></a>Decimal places

Leave as it is. 2 items: 2 different. Up to six are taken; Odoo follows the decimals set for units.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-328](c-transfers.md#c-328) | UserError('\\n'.join(err)) | Transfers › Validate | Up to six decimals are taken; Odoo follows the decimals set for units |
| [C-342](c-transfers.md#c-342) | The quantity done for the product "%(product)s" doesn't respect the rounding precision defined on the unit of measure "%(unit)s". Please change the quantity done or the rounding precision … | Transfers › Validate | Up to six decimals are taken; Odoo follows the decimals set for units |

### <a id="rfid"></a>RFID readers

Leave as it is. 2 items: 2 missing. A limit of the platform: the reader needs its driver in an app on the phone, and HAP cannot load one.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [P-067](p-paid-parts.md#p-067) | RFID: many tags read at once with a Zebra RFD40, on receipts, transfers and counts | Barcode | Needs the reader and an app on the phone with its driver; HAP has none |
| [P-068](p-paid-parts.md#p-068) | RFID: product codes that fit (GTIN-14) and serial numbers in the tag | Barcode | Needs the reader and its driver on the phone |

### <a id="mergelines"></a>Two lines for the same product stay two lines

Leave as it is. 1 item: 1 different. The quantities are the same.

| No. | Odoo 19 | In EMS | What is different |
|---|---|---|---|
| [C-288](c-transfers.md#c-288) | Two operations for the same product become one when the transfer is confirmed | Transfers › Mark as To Do | Two lines stay two lines |
