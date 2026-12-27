# Same as in Odoo, but not tested

[Back to the overview](README.md). 69 items. They stand in the app and look like Odoo's, but no test shows that they work: nobody ran into the refusal, used the filter, printed the sheet or opened the list in a test. They are part of the acceptance test (part 8).

| No. | Odoo 19 | In EMS | Remark |
|---|---|---|---|
| [A-052](a-menus-and-settings.md#a-052) | `default_picking_policy` | Companies › Quotations › Shipping Policy |   |
| [A-061](a-menus-and-settings.md#a-061) | `horizon_days` | Companies › Replenishment Horizon |   |
| [A-077](a-menus-and-settings.md#a-077) | `stock_move_email.stock_move_email_validation` | Companies › Email Confirmation | Switched off on purpose until Li Wei decides; the e-mail with the switch on is not tested |
| [C-057](c-transfers.md#c-057) | Next Transfer `stock.picking.action_next_transfer` | Transfers › Next Transfers |   |
| [C-080](c-transfers.md#c-080) | Done `stock.move.done` | Stock Moves › Moves Analysis — List (quick filter Status) |   |
| [C-081](c-transfers.md#c-081) | To Do `stock.move.future` | Stock Moves › Moves Analysis — List (quick filter Status) |   |
| [C-082](c-transfers.md#c-082) | Incoming `stock.move.incoming` | Stock Moves › Moves Analysis — List (quick filter Operation Type) |   |
| [C-084](c-transfers.md#c-084) | Outgoing `stock.move.outgoing` | Stock Moves › Moves Analysis — List (quick filter Operation Type) |   |
| [C-085](c-transfers.md#c-085) | Ready `stock.move.ready` | Stock Moves › Moves Analysis — List (quick filter Status) |   |
| [C-098](c-transfers.md#c-098) | To Do `stock.move.line.todo` | Stock Move Lines › Moves History (quick filter Status) |   |
| [C-116](c-transfers.md#c-116) | My Transfers `stock.picking.my_transfers` | Transfers › All Transfers (quick filter Responsible) |   |
| [C-176](c-transfers.md#c-176) | Operation Type `stock.move.picking_type_id` | Stock Moves › Moves Analysis — List (quick filter Operation Type) |   |
| [C-316](c-transfers.md#c-316) | The number of Serial Numbers to generate must be greater than zero. | Stock Moves › Generate Serials / Lots |   |
| [C-334](c-transfers.md#c-334) | This lot %(lot_name)s is incompatible with this product %(product_name)s | Transfers › Validate | Said at Validate |
| [C-347](c-transfers.md#c-347) | Nothing to check the availability for. | Transfers › Check Availability |   |
| [C-352](c-transfers.md#c-352) | %s: Nothing to split. Fill the quantities you want in a new transfer in the done quantities | Transfers › Split |   |
| [C-354](c-transfers.md#c-354) | %s: Can't split: quantities done can't be above demand | Transfers › Split |   |
| [D-027](d-batches-and-waves.md#d-027) | Done `stock.picking.batch.done` | Batch Transfers › Batch Transfers (quick filter Status) |   |
| [D-028](d-batches-and-waves.md#d-028) | Draft `stock.picking.batch.draft` | Batch Transfers › Batch Transfers (quick filter Status) |   |
| [D-033](d-batches-and-waves.md#d-033) | In Progress `stock.picking.batch.in_progress` | Batch Transfers › Batch Transfers (quick filter Status) |   |
| [D-034](d-batches-and-waves.md#d-034) | My Transfers `stock.picking.batch.my_transfers` | Batch Transfers › Batch Transfers (quick filter Responsible) |   |
| [D-083](d-batches-and-waves.md#d-083) | The selected transfers should belong to the same operation type | Batch Transfers › Add to Wave |   |
| [D-093](d-batches-and-waves.md#d-093) | Batch transfers cannot be merged with wave transfers and vice versa. | Batch Transfers › Merge |   |
| [D-095](d-batches-and-waves.md#d-095) | You cannot merge done or cancelled batch/wave transfers. | Batch Transfers › Merge |   |
| [E-056](e-stock-and-counts.md#e-056) | My Counts `stock.quant.my_count` | Stock › Physical Inventory (quick filter User) |   |
| [E-161](e-stock-and-counts.md#e-161) | The Lot/Serial number (%s) is linked to another product. | Transfers › Validate |   |
| [E-164](e-stock-and-counts.md#e-164) | You cannot modify inventory loss quantity: Editing quantities in an Inventory Adjustment location is forbidden,those locations are used as counterpart when correcting the quantities. | Stock › Apply | Said when the count is applied |
| [F-005](f-products-and-forecast.md#f-005) | Locations `product.product.%(action_view_quants)d` | Product Variants › Stock by Location | A list on the form |
| [F-006](f-products-and-forecast.md#f-006) | History `product.product.%(stock_move_line_action)d` | Product Variants › Moves History | A list on the form |
| [F-009](f-products-and-forecast.md#f-009) | Min: Max: `product.product.action_view_orderpoints` | Product Variants › Reordering Rules | A list on the form |
| [F-011](f-products-and-forecast.md#f-011) | In: Out: `product.product.action_view_stock_move_lines` | Product Variants › Moves History | A list on the form |
| [F-016](f-products-and-forecast.md#f-016) | `product.template.action_open_quants` | Products › Stock by Location | A list on the form |
| [F-018](f-products-and-forecast.md#f-018) | Min: Max: `product.template.action_view_orderpoints` | Products › Reordering Rules | A list on the form |
| [F-020](f-products-and-forecast.md#f-020) | In: Out: `product.template.action_view_stock_move_lines` | Products › Moves History | A list on the form |
| [F-030](f-products-and-forecast.md#f-030) | Stock Variation `product.category.account_stock_variation_id` | Product Categories › Stock Variation |   |
| [F-037](f-products-and-forecast.md#f-037) | Force Removal Strategy `product.category.removal_strategy_id` | Product Categories › Force Removal Strategy |   |
| [F-045](f-products-and-forecast.md#f-045) | Product `product.product.display_name` | Product Variants › Display Name |   |
| [G-026](g-lots-and-expiry.md#g-026) | Create Date `stock.lot.create_date` | Lots & Serial Numbers › Created On |   |
| [H-028](h-places-and-packages.md#h-028) | View `stock.package.history.action_show_package` | Package History › Package | A link |
| [H-031](h-places-and-packages.md#h-031) | Customer `stock.location.customer` | Locations › Locations (quick filter Location Type) |   |
| [H-033](h-places-and-packages.md#h-033) | Internal `stock.location.in_location` | Locations › Locations (quick filter Location Type) |   |
| [H-035](h-places-and-packages.md#h-035) | Inventory Loss `stock.location.inventory` | Locations › Locations (quick filter Location Type) |   |
| [H-036](h-places-and-packages.md#h-036) | Production `stock.location.prod_inv_location` | Locations › Locations (quick filter Location Type) |   |
| [H-037](h-places-and-packages.md#h-037) | Vendor `stock.location.supplier` | Locations › Locations (quick filter Location Type) |   |
| [H-038](h-places-and-packages.md#h-038) | Virtual `stock.location.view` | Locations › Locations (quick filter Location Type) |   |
| [H-184](h-places-and-packages.md#h-184) | This location's usage cannot be changed to view as it contains products. | Locations › Location Type |   |
| [H-185](h-places-and-packages.md#h-185) | Internal locations having stock can't be converted | Locations › Location Type |   |
| [H-196](h-places-and-packages.md#h-196) | unique(barcode) \| A barcode can only be assigned to one package type! | Package Types › Barcode |   |
| [H-198](h-places-and-packages.md#h-198) | CHECK(width>=0.0) \| Width must be positive | Package Types | The rule stands in the app: sizes and weights must be positive; tried for one size only |
| [H-200](h-places-and-packages.md#h-200) | CHECK(max_weight>=0.0) \| Max Weight must be positive | Package Types | The rule stands in the app: sizes and weights must be positive; tried for one size only |
| [I-035](i-routes-and-replenishment.md#i-035) | Automatic `stock.warehouse.orderpoint.filter_creation_automatic_trigger` | Reordering Rules › Replenishment (quick filter Trigger) |   |
| [I-036](i-routes-and-replenishment.md#i-036) | Manual `stock.warehouse.orderpoint.filter_creation_manual_trigger` | Reordering Rules › Replenishment (quick filter Trigger) |   |
| [K-022](k-valuation.md#k-022) | Variation Account `account.account.account_stock_variation_id` | Chart of Accounts › Variation Account |   |
| [L-019](l-sales-and-purchase.md#l-019) | Move `purchase.order.move_ids` | Purchase Order Lines › Stock Moves |   |
| [L-020](l-sales-and-purchase.md#l-020) | On Time Rate `purchase.order.on_time_rate` | Purchase Orders › On-Time Delivery |   |
| [L-025](l-sales-and-purchase.md#l-025) | Reservation `purchase.order.line.move_ids` | Purchase Order Lines › Stock Moves |   |
| [L-031](l-sales-and-purchase.md#l-031) | On-time Rate `res.partner.on_time_rate` | Contacts › On-time Rate |   |
| [L-041](l-sales-and-purchase.md#l-041) | Expected Date `sale.order.expected_date` | Orders › Expected Delivery |   |
| [L-057](l-sales-and-purchase.md#l-057) | The days a vendor was on time | Contacts › On-time Rate |   |
| [L-059](l-sales-and-purchase.md#l-059) | People are told when an order is lowered after shipping began | Orders; Transfers | The open delivery is lowered with the order; an activity says what to bring back |
| [N-037](n-prints-and-rights.md#n-037) | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | Role Inventory User | Reads the lines of the orders |
| [N-079](n-prints-and-rights.md#n-079) | Location Barcode `action_report_location_barcode` | Locations › Location Barcode (print) |   |
| [N-083](n-prints-and-rights.md#n-083) | Package Barcode with Contents `action_report_package_barcode` | Packages › Package Contents (print) |   |
| [N-095](n-prints-and-rights.md#n-095) | Operation type (PDF) `action_report_picking_type_label` | Operation Types › Operation Type Barcode (print) |   |
| [P-003](p-paid-parts.md#p-003) | A box counts as its whole content (barcode of the packaging) | Barcode › Scan Screen |   |
| [P-040](p-paid-parts.md#p-040) | GS1 label: product, lot and quantity in one scan | Barcode › Scan Screen |   |
| [P-053](p-paid-parts.md#p-053) | Operation analysis: Moves lines count by operation | Inventory Reporting (Moves by Operation Type) |   |
| [P-077](p-paid-parts.md#p-077) | Scanners that type like a keyboard (Zebra, Honeywell, Datalogic, USB, Bluetooth) | Barcode › Scan Screen | The box takes what is typed and Enter; no scanner was tried |
| [P-083](p-paid-parts.md#p-083) | Type the lot or serial number (pencil) | Barcode › Scan Screen | On receipts |
