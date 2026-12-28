# Same as in Odoo, but not tested

[Back to the overview](README.md). 51 items. They stand in the app and look like Odoo's, but no test shows that they work: nobody ran into the refusal, used the filter, printed the sheet or opened the list in a test. They are part of the acceptance test (part 8).

| No. | Odoo 19 | In EMS | Remark |
|---|---|---|---|
| [A-052](a-menus-and-settings.md#a-052) | `default_picking_policy` | Companies › Quotations › Shipping Policy |   |
| [A-077](a-menus-and-settings.md#a-077) | `stock_move_email.stock_move_email_validation` | Companies › Email Confirmation | Switched off on purpose until Li Wei decides; the e-mail with the switch on is not tested |
| [C-080](c-transfers.md#c-080) | Done `stock.move.done` | Stock Moves › Moves Analysis — List (quick filter Status) |   |
| [C-081](c-transfers.md#c-081) | To Do `stock.move.future` | Stock Moves › Moves Analysis — List (quick filter Status) |   |
| [C-082](c-transfers.md#c-082) | Incoming `stock.move.incoming` | Stock Moves › Moves Analysis — List (quick filter Operation Type) |   |
| [C-084](c-transfers.md#c-084) | Outgoing `stock.move.outgoing` | Stock Moves › Moves Analysis — List (quick filter Operation Type) |   |
| [C-085](c-transfers.md#c-085) | Ready `stock.move.ready` | Stock Moves › Moves Analysis — List (quick filter Status) |   |
| [C-098](c-transfers.md#c-098) | To Do `stock.move.line.todo` | Stock Move Lines › Moves History (quick filter Status) |   |
| [C-116](c-transfers.md#c-116) | My Transfers `stock.picking.my_transfers` | Transfers › All Transfers (quick filter Responsible) |   |
| [C-176](c-transfers.md#c-176) | Operation Type `stock.move.picking_type_id` | Stock Moves › Moves Analysis — List (quick filter Operation Type) |   |
| [D-027](d-batches-and-waves.md#d-027) | Done `stock.picking.batch.done` | Batch Transfers › Batch Transfers (quick filter Status) |   |
| [D-028](d-batches-and-waves.md#d-028) | Draft `stock.picking.batch.draft` | Batch Transfers › Batch Transfers (quick filter Status) |   |
| [D-033](d-batches-and-waves.md#d-033) | In Progress `stock.picking.batch.in_progress` | Batch Transfers › Batch Transfers (quick filter Status) |   |
| [D-034](d-batches-and-waves.md#d-034) | My Transfers `stock.picking.batch.my_transfers` | Batch Transfers › Batch Transfers (quick filter Responsible) |   |
| [D-083](d-batches-and-waves.md#d-083) | The selected transfers should belong to the same operation type | Batch Transfers › Add to Wave |   |
| [D-093](d-batches-and-waves.md#d-093) | Batch transfers cannot be merged with wave transfers and vice versa. | Batch Transfers › Merge |   |
| [D-095](d-batches-and-waves.md#d-095) | You cannot merge done or cancelled batch/wave transfers. | Batch Transfers › Merge |   |
| [E-056](e-stock-and-counts.md#e-056) | My Counts `stock.quant.my_count` | Stock › Physical Inventory (quick filter User) |   |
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
| [K-022](k-valuation.md#k-022) | Variation Account `account.account.account_stock_variation_id` | Chart of Accounts › Variation Account |   |
| [L-019](l-sales-and-purchase.md#l-019) | Move `purchase.order.move_ids` | Purchase Order Lines › Stock Moves |   |
| [L-020](l-sales-and-purchase.md#l-020) | On Time Rate `purchase.order.on_time_rate` | Purchase Orders › On-Time Delivery |   |
| [L-025](l-sales-and-purchase.md#l-025) | Reservation `purchase.order.line.move_ids` | Purchase Order Lines › Stock Moves |   |
| [L-031](l-sales-and-purchase.md#l-031) | On-time Rate `res.partner.on_time_rate` | Contacts › On-time Rate |   |
| [L-057](l-sales-and-purchase.md#l-057) | The days a vendor was on time | Contacts › On-time Rate |   |
| [N-037](n-prints-and-rights.md#n-037) | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | Role Inventory User | Reads the lines of the orders |
| [N-079](n-prints-and-rights.md#n-079) | Location Barcode `action_report_location_barcode` | Locations › Location Barcode (print) |   |
| [N-083](n-prints-and-rights.md#n-083) | Package Barcode with Contents `action_report_package_barcode` | Packages › Package Contents (print) |   |
| [N-095](n-prints-and-rights.md#n-095) | Operation type (PDF) `action_report_picking_type_label` | Operation Types › Operation Type Barcode (print) |   |
| [P-003](p-paid-parts.md#p-003) | A box counts as its whole content (barcode of the packaging) | Barcode › Scan Screen |   |
| [P-040](p-paid-parts.md#p-040) | GS1 label: product, lot and quantity in one scan | Barcode › Scan Screen |   |
| [P-053](p-paid-parts.md#p-053) | Operation analysis: Moves lines count by operation | Inventory Reporting (Moves by Operation Type) |   |
| [P-077](p-paid-parts.md#p-077) | Scanners that type like a keyboard (Zebra, Honeywell, Datalogic, USB, Bluetooth) | Barcode › Scan Screen | The box takes what is typed and Enter; no scanner was tried |
| [P-083](p-paid-parts.md#p-083) | Type the lot or serial number (pencil) | Barcode › Scan Screen | On receipts |
