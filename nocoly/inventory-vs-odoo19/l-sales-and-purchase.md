# L. What Inventory adds to Sales, Purchase, Contacts and Companies

[Back to the overview](README.md). 71 items: 45 same, 3 different, 2 missing, 21 in another module; 1 technical ones stand at the end and are not counted.

## Screens

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="l-001"></a>L-001 | graph of vendor.delay.report `vendor_delay_report_view_graph` | [vendor_delay_report.xml:15](../../addons/purchase_stock/report/vendor_delay_report.xml#L15) | Other module | Purchase Orders › On-Time Delivery | There as a percentage on the vendor and the order, not as a graph over time |   |

## Buttons

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="l-002"></a>L-002 | % On-Time Delivery No data yet `purchase.order.%(action_purchase_vendor_delay_report)d` | [purchase_views.xml:36](../../addons/purchase_stock/views/purchase_views.xml#L36) | Other module | Purchase Orders › On-Time Delivery | There |   |
| <a id="l-003"></a>L-003 | Forecast Report `purchase.order.action_product_forecast_report` | [purchase_views.xml:31](../../addons/purchase_stock/views/purchase_views.xml#L31) · [purchase_views.xml:32](../../addons/purchase_stock/views/purchase_views.xml#L32) | Other module | Purchase Order Lines | Not there: a sign on a line whose product is short, with the forecast behind it |   |
| <a id="l-004"></a>L-004 | `purchase.order.action_view_dropship` | [purchase_order_views.xml:13](../../addons/stock_dropshipping/views/purchase_order_views.xml#L13) | Other module | Purchase Orders › Receipts | There: dropships stand in the same list |   |
| <a id="l-005"></a>L-005 | Receive `purchase.order.action_view_picking` | [purchase_views.xml:13](../../addons/purchase_stock/views/purchase_views.xml#L13) · [purchase_views.xml:19](../../addons/purchase_stock/views/purchase_views.xml#L19) | Other module | Purchase Orders › Receipts | There |   |
| <a id="l-006"></a>L-006 | % On-time Rate `res.partner.%(action_purchase_vendor_delay_report)d` | [res_partner_views.xml:14](../../addons/purchase_stock/views/res_partner_views.xml#L14) | Other module | Contacts › On-time Rate, On-time Delivery | There |   |
| <a id="l-007"></a>L-007 | Lots/Serial Numbers `res.partner.action_view_stock_serial` | [res_partner_views.xml:40](../../addons/stock/views/res_partner_views.xml#L40) | Different | Contacts › Lots/Serial Numbers (tab) | With the lots of the contacts one level below; Odoo takes all levels | [S-1150](tests.md#s-1150) [S-1151](tests.md#s-1151) |
| <a id="l-008"></a>L-008 | Add shipping `sale.order.action_open_delivery_wizard` | [sale_order_views.xml:18](../../addons/delivery/views/sale_order_views.xml#L18) · [sale_order_views.xml:25](../../addons/delivery/views/sale_order_views.xml#L25) · and 1 more | Same | Orders › Add Shipping |   | [S-393](tests.md#s-393) UF:SALES-09.4 |
| <a id="l-009"></a>L-009 | `sale.order.action_view_delivery` | [sale_order_views.xml:17](../../addons/sale_stock/views/sale_order_views.xml#L17) | Same | Orders › Deliveries | A list on the form | UF:SALES-03.8 |
| <a id="l-010"></a>L-010 | `sale.order.action_view_dropship` | [sale_order_views.xml:17](../../addons/stock_dropshipping/views/sale_order_views.xml#L17) | Same | Orders › Deliveries | Dropships stand in the same list | UF:SALES-16.4 |

## Filters

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="l-011"></a>L-011 | Late Availability `sale.order.late_availability` | [sale_order_views.xml:122](../../addons/sale_stock/views/sale_order_views.xml#L122) | Other module | Orders › Late Availability | A list of its own since 28 Dec (Sales is Casimir's) |   |
| <a id="l-012"></a>L-012 | Effective Date Last Year `vendor.delay.report.later_than_a_year_ago` | [vendor_delay_report.xml:10](../../addons/purchase_stock/report/vendor_delay_report.xml#L10) | Other module | Contacts › On-time Delivery | There, without this filter |   |

## Fields

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="l-013"></a>L-013 | Dest Address `purchase.order.dest_address_id` | [purchase_views.xml:74](../../addons/purchase_stock/views/purchase_views.xml#L74) | Same | Purchase Orders › Dropship Address |   | UF:PUR-09.4 |
| <a id="l-014"></a>L-014 | Dropship `purchase.order.dropship_picking_count` | [purchase_order_views.xml:14](../../addons/stock_dropshipping/views/purchase_order_views.xml#L14) | Same | Purchase Orders › Receipts |   | UF:SALES-16.4 |
| <a id="l-015"></a>L-015 | Arrival `purchase.order.effective_date` | [purchase_views.xml:49](../../addons/purchase_stock/views/purchase_views.xml#L49) | Same | Purchase Orders › Arrival |   | UF:PUR-02.5 |
| <a id="l-016"></a>L-016 | Receipt `purchase.order.incoming_picking_count` | [purchase_views.xml:20](../../addons/purchase_stock/views/purchase_views.xml#L20) | Same | Purchase Orders › Receipts |   | UF:PUR-02.4 |
| <a id="l-017"></a>L-017 | Incoterm `purchase.order.incoterm_id` | [purchase_views.xml:69](../../addons/purchase_stock/views/purchase_views.xml#L69) | Same | Purchase Orders › Incoterm |   | UF:PUR-13.2 |
| <a id="l-018"></a>L-018 | Incoterm Location `purchase.order.incoterm_location` | [purchase_views.xml:70](../../addons/purchase_stock/views/purchase_views.xml#L70) | Same | Purchase Orders › Incoterm Location |   | UF:PUR-13.2 |
| <a id="l-019"></a>L-019 | Move `purchase.order.move_ids` | [purchase_views.xml:52](../../addons/purchase_stock/views/purchase_views.xml#L52) | Same | Purchase Order Lines › Stock Moves |   | [S-1394](tests.md#s-1394) |
| <a id="l-020"></a>L-020 | On Time Rate `purchase.order.on_time_rate` | [purchase_views.xml:37](../../addons/purchase_stock/views/purchase_views.xml#L37) | Same | Purchase Orders › On-Time Delivery |   | [S-1394](tests.md#s-1394) |
| <a id="l-021"></a>L-021 | OTD `purchase.order.on_time_rate_perc` | [purchase_views.xml:9](../../addons/purchase_requisition_stock/views/purchase_views.xml#L9) | Other module | Purchase Orders › On-Time Delivery | There |   |
| <a id="l-022"></a>L-022 | Deliver To `purchase.order.picking_type_id` | [purchase_views.xml:73](../../addons/purchase_stock/views/purchase_views.xml#L73) | Same | Purchase Orders › Deliver To |   | UF:PUR-09.1 UF:PUR-13.2 |
| <a id="l-023"></a>L-023 | Propagate Cancel `purchase.order.propagate_cancel` | [purchase_views.xml:58](../../addons/purchase_stock/views/purchase_views.xml#L58) | Missing | Purchase Order Lines | Developer mode only in Odoo |   |
| <a id="l-024"></a>L-024 | Receipt Status `purchase.order.receipt_status` | [purchase_views.xml:55](../../addons/purchase_stock/views/purchase_views.xml#L55) | Same | Purchase Orders › Receipt Status |   | UF:PUR-02.5 |
| <a id="l-025"></a>L-025 | Reservation `purchase.order.line.move_ids` | [purchase_views.xml:86](../../addons/purchase_stock/views/purchase_views.xml#L86) | Same | Purchase Order Lines › Stock Moves |   | [S-1394](tests.md#s-1394) |
| <a id="l-026"></a>L-026 | OTD `purchase.order.line.on_time_rate_perc` | [purchase_views.xml:20](../../addons/purchase_requisition_stock/views/purchase_views.xml#L20) | Other module | Purchase Order Lines › Compare Prices | Not there: the on-time rate beside the prices |   |
| <a id="l-027"></a>L-027 | Warehouse `purchase.report.picking_type_id` | [purchase_report_views.xml:10](../../addons/purchase_stock/report/purchase_report_views.xml#L10) | Other module | Purchase | Not there: the purchase analysis by warehouse |   |
| <a id="l-028"></a>L-028 | Operation Type `purchase.requisition.picking_type_id` | [purchase_requisition_views.xml:10](../../addons/purchase_requisition_stock/views/purchase_requisition_views.xml#L10) | Other module | Purchase | Not there: purchase agreements |   |
| <a id="l-029"></a>L-029 | Week Day `res.partner.group_on` | [res_partner_views.xml:32](../../addons/purchase_stock/views/res_partner_views.xml#L32) | Other module | Contacts | Not there: the weekday for it (Purchase) |   |
| <a id="l-030"></a>L-030 | Group RFQ `res.partner.group_rfq` | [res_partner_views.xml:29](../../addons/purchase_stock/views/res_partner_views.xml#L29) | Other module | Contacts | Not there: join the requests for quotation of a vendor by day or week (Purchase) |   |
| <a id="l-031"></a>L-031 | On-time Rate `res.partner.on_time_rate` | [res_partner_views.xml:18](../../addons/purchase_stock/views/res_partner_views.xml#L18) | Same | Contacts › On-time Rate |   | [S-1394](tests.md#s-1394) |
| <a id="l-032"></a>L-032 | Message for Stock Picking `res.partner.picking_warn_msg` | [res_partner_views.xml:32](../../addons/stock/views/res_partner_views.xml#L32) | Same | Contacts › Message for Stock Picking |   | [S-641](tests.md#s-641) |
| <a id="l-033"></a>L-033 | Delivery Method `res.partner.property_delivery_carrier_id` | [res_partner_views.xml:10](../../addons/delivery/views/res_partner_views.xml#L10) | Same | Contacts › Delivery Method |   | UF:SALES-09.3 |
| <a id="l-034"></a>L-034 | Customer Location `res.partner.property_stock_customer` | [res_partner_views.xml:15](../../addons/stock/views/res_partner_views.xml#L15) | Same | Contacts › Customer Location |   | [S-1048](tests.md#s-1048) [S-1053](tests.md#s-1053) [S-1056](tests.md#s-1056) [S-1059](tests.md#s-1059) [S-1060](tests.md#s-1060) [S-1061](tests.md#s-1061) [S-1062](tests.md#s-1062) [S-1063](tests.md#s-1063) [S-1069](tests.md#s-1069) [S-1070](tests.md#s-1070) [S-1071](tests.md#s-1071) [S-1072](tests.md#s-1072) [S-1074](tests.md#s-1074) [S-1088](tests.md#s-1088) [S-1089](tests.md#s-1089) |
| <a id="l-035"></a>L-035 | Vendor Location `res.partner.property_stock_supplier` | [res_partner_views.xml:16](../../addons/stock/views/res_partner_views.xml#L16) | Same | Contacts › Vendor Location |   | [S-1046](tests.md#s-1046) [S-1047](tests.md#s-1047) [S-1048](tests.md#s-1048) [S-1051](tests.md#s-1051) [S-1052](tests.md#s-1052) [S-1053](tests.md#s-1053) [S-1054](tests.md#s-1054) [S-1055](tests.md#s-1055) |
| <a id="l-036"></a>L-036 | Commitment Date `sale.order.commitment_date` | [sale_order_views.xml:36](../../addons/sale_stock/views/sale_order_views.xml#L36) | Same | Orders › Delivery Date |   | [S-234](tests.md#s-234) |
| <a id="l-037"></a>L-037 | Delivery `sale.order.delivery_count` | [sale_order_views.xml:18](../../addons/sale_stock/views/sale_order_views.xml#L18) | Same | Orders › Deliveries |   | UF:SALES-03.8 |
| <a id="l-038"></a>L-038 | Delivery Status `sale.order.delivery_status` | [sale_order_views.xml:40](../../addons/sale_stock/views/sale_order_views.xml#L40) | Same | Orders › Delivery Status |   | UF:SALES-04.4 UF:SALES-04.7 |
| <a id="l-039"></a>L-039 | Dropship `sale.order.dropship_picking_count` | [sale_order_views.xml:18](../../addons/stock_dropshipping/views/sale_order_views.xml#L18) | Same | Orders › Deliveries |   | UF:SALES-16.4 |
| <a id="l-040"></a>L-040 | Effective Date `sale.order.effective_date` | [sale_order_views.xml:39](../../addons/sale_stock/views/sale_order_views.xml#L39) | Other module | Orders › Effective Date | There since 28 Dec, built by Casimir, not tested by Inventory |   |
| <a id="l-041"></a>L-041 | Expected Date `sale.order.expected_date` | [sale_order_views.xml:37](../../addons/sale_stock/views/sale_order_views.xml#L37) | Same | Orders › Expected Delivery |   | [S-1023](tests.md#s-1023) |
| <a id="l-042"></a>L-042 | Incoterm `sale.order.incoterm` | [sale_order_views.xml:27](../../addons/sale_stock/views/sale_order_views.xml#L27) | Same | Orders › Incoterm |   | UF:SALES-15.4 |
| <a id="l-043"></a>L-043 | Incoterm Location `sale.order.incoterm_location` | [sale_order_views.xml:28](../../addons/sale_stock/views/sale_order_views.xml#L28) | Same | Orders › Incoterm Location |   | UF:SALES-15.4 |
| <a id="l-044"></a>L-044 | `sale.order.json_popover` | [sale_order_views.xml:43](../../addons/sale_stock/views/sale_order_views.xml#L43) | Other module | Orders › Goods That Come Too Late; Order Lines › Planning Issue | There since 28 Dec, built by Casimir, not tested by Inventory |   |
| <a id="l-045"></a>L-045 | Shipping Policy `sale.order.picking_policy` | [sale_order_views.xml:29](../../addons/sale_stock/views/sale_order_views.xml#L29) | Same | Orders › Shipping Policy |   | [S-1013](tests.md#s-1013) UF:SALES-04.11 |
| <a id="l-046"></a>L-046 | Route `sale.order.route_ids` | [sale_order_views.xml:46](../../addons/sale_stock/views/sale_order_views.xml#L46) | Same | Order Lines › Routes | Several at once since 29 Dec (field changed by Casimir) | [S-1091](tests.md#s-1091) [S-1092](tests.md#s-1092) [S-1093](tests.md#s-1093) |
| <a id="l-047"></a>L-047 | Shipping Weight `sale.order.shipping_weight` | [sale_order_views.xml:37](../../addons/delivery/views/sale_order_views.xml#L37) | Other module | Orders › Shipping Weight | There since 28 Dec, built by Casimir, not tested by Inventory |   |
| <a id="l-048"></a>L-048 | Warehouse `sale.order.warehouse_id` | [sale_order_views.xml:26](../../addons/sale_stock/views/sale_order_views.xml#L26) | Same | Orders › Warehouse |   | UF:SALES-10.4 |
| <a id="l-049"></a>L-049 | Routes `sale.order.line.route_ids` | [sale_order_line_views.xml:10](../../addons/sale_stock/views/sale_order_line_views.xml#L10) | Same | Order Lines › Routes | Several at once since 29 Dec (field changed by Casimir) | [S-1091](tests.md#s-1091) [S-1092](tests.md#s-1092) [S-1093](tests.md#s-1093) |
| <a id="l-050"></a>L-050 | On-Time Delivery Rate `vendor.delay.report.on_time_rate` | [vendor_delay_report.xml:21](../../addons/purchase_stock/report/vendor_delay_report.xml#L21) | Other module | Contacts › On-time Delivery, On-time Rate | There |   |
| <a id="l-051"></a>L-051 | Vendor `vendor.delay.report.partner_id` | [vendor_delay_report.xml:8](../../addons/purchase_stock/report/vendor_delay_report.xml#L8) | Other module | Contacts › On-time Delivery, On-time Rate | There |   |
| <a id="l-052"></a>L-052 | Product `vendor.delay.report.product_id` | [vendor_delay_report.xml:9](../../addons/purchase_stock/report/vendor_delay_report.xml#L9) | Other module | Contacts › On-time Delivery, On-time Rate | There |   |

## What happens by itself

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="l-053"></a>L-053 | A cancelled purchase cancels its open receipts | [purchase_order.py:188](../../addons/purchase_stock/models/purchase_order.py#L188) | Same | Purchase Orders › Cancel |   | [A-627](tests.md#a-627) |
| <a id="l-054"></a>L-054 | A confirmed purchase makes its receipt | [purchase_order.py:377](../../addons/purchase_stock/models/purchase_order.py#L377) | Same | Purchase Orders › Confirm Order |   | [S-444](tests.md#s-444) [S-800](tests.md#s-800) [A-74](tests.md#a-74) |
| <a id="l-055"></a>L-055 | Goods sent straight from the vendor to the customer | [purchase.py:43](../../addons/stock_dropshipping/models/purchase.py#L43) | Same | Routes; Purchase Orders |   | [A-656](tests.md#a-656) [A-657](tests.md#a-657) [A-658](tests.md#a-658) |
| <a id="l-056"></a>L-056 | A new arrival date on the purchase reaches the receipt | [purchase_order_line.py:161](../../addons/purchase_stock/models/purchase_order_line.py#L161) | Same | Purchase Orders › Expected Arrival |   | [A-75](tests.md#a-75) |
| <a id="l-057"></a>L-057 | The days a vendor was on time | [res_partner.py:41](../../addons/purchase_stock/models/res_partner.py#L41) | Different | Contacts › On-time Rate | All orders of the vendor count; Odoo takes those of the last 365 days | [S-1394](tests.md#s-1394) |
| <a id="l-058"></a>L-058 | A cancelled order cancels its open deliveries | [sale_order.py:263](../../addons/sale_stock/models/sale_order.py#L263) | Same | Orders › Cancel |   | [S-428](tests.md#s-428) [S-429](tests.md#s-429) [S-443](tests.md#s-443) [S-984](tests.md#s-984) |
| <a id="l-059"></a>L-059 | People are told when an order is lowered after shipping began | [sale_order.py:315](../../addons/sale_stock/models/sale_order.py#L315) | Same | Orders; Transfers | The open delivery is lowered with the order; an activity says what to bring back | [S-992](tests.md#s-992) |
| <a id="l-060"></a>L-060 | A new quantity on a confirmed order reaches its delivery | [sale_order_line.py:431](../../addons/sale_stock/models/sale_order_line.py#L431) | Same | Order Lines › Quantity |   | [A-731](tests.md#a-731) [A-995](tests.md#a-995) [S-342](tests.md#s-342) [S-989](tests.md#s-989) [S-995](tests.md#s-995) [S-1002](tests.md#s-1002) |
| <a id="l-061"></a>L-061 | A sales order makes its deliveries | [sale_order_line.py:390](../../addons/sale_stock/models/sale_order_line.py#L390) | Same | Orders › Confirm |   | [S-400](tests.md#s-400) [S-450](tests.md#s-450) [A-656](tests.md#a-656) |
| <a id="l-062"></a>L-062 | What was delivered is counted on the order line | [sale_order_line.py:199](../../addons/sale_stock/models/sale_order_line.py#L199) | Same | Order Lines › Quantity Delivered |   | [A-748](tests.md#a-748) |
| <a id="l-071"></a>L-071 | A dropship line added to a confirmed order is bought | [sale_order_line.py:390](../../addons/sale_stock/models/sale_order_line.py#L390) · [sale.py:42](../../addons/stock_dropshipping/models/sale.py#L42) | Same | Order Lines › Quantity, Routes; Purchase Orders | EMS also says it when the vendor has the order already; Odoo changes nothing there and is silent | [S-1080](tests.md#s-1080) [S-1081](tests.md#s-1081) [S-1082](tests.md#s-1082) [S-1083](tests.md#s-1083) [S-1084](tests.md#s-1084) [S-1085](tests.md#s-1085) [S-1086](tests.md#s-1086) [S-1090](tests.md#s-1090) |
| <a id="l-072"></a>L-072 | A new delivery address on a confirmed order reaches its open deliveries | [sale_order.py:165](../../addons/sale_stock/models/sale_order.py#L165) | Same | Orders › Delivery Address; Transfers | By itself, with place, operations and detailed lines; Odoo asks in the form, else it gives a to-do | [S-1073](tests.md#s-1073) [S-1074](tests.md#s-1074) |

## Refusals and warnings

| No. | Odoo 19 | Where in Odoo | Result | In EMS | What is different | Evidence |
|---|---|---|---|---|---|---|
| <a id="l-063"></a>L-063 | Warning!: This product has the "Buy" route checked but is not purchasable. | [product.py:26](../../addons/purchase_stock/models/product.py#L26) | Same | Products › Purchase, Routes | Said in a notice after the change is saved (built by Casimir) | [S-1057](tests.md#s-1057) |
| <a id="l-065"></a>L-065 | The warehouse of operation type (%(operation_type)s) is inconsistent with location (%(location)s) of reordering rule (%(reordering_rule)s) for product %(product)s. Change the operation type … | [purchase_order_line.py:279](../../addons/purchase_stock/models/purchase_order_line.py#L279) | Other module | Purchase Orders › Confirm Order | Not there: nothing checks that Deliver To belongs to the warehouse of the reordering rule behind the line (Purchase is hong's (Travis)) |   |
| <a id="l-066"></a>L-066 | The following replenishment order has been generated: %s | [stock.py:286](../../addons/purchase_stock/models/stock.py#L286) | Same | Reordering Rules › Last Purchase Order |   | UF:WMS-13.6 UF:WMS-13.9 |
| <a id="l-067"></a>L-067 | You must set a warehouse on your sale order to proceed. | [sale_order.py:159](../../addons/sale_stock/models/sale_order.py#L159) | Same | Orders › Warehouse | A workflow that confirms an order without one gets no delivery, and the order says why | [A-2018](tests.md#a-2018) [S-1139](tests.md#s-1139) [S-1147](tests.md#s-1147) |
| <a id="l-068"></a>L-068 | You must have a warehouse for line using a delivery in different company. | [sale_order.py:163](../../addons/sale_stock/models/sale_order.py#L163) | Missing | Orders | EMS works for one company |   |
| <a id="l-069"></a>L-069 | Warning!: Do not forget to change the partner on the following delivery orders: %s | [sale_order.py:252](../../addons/sale_stock/models/sale_order.py#L252) | Different | Orders › Delivery Address | No warning: the open deliveries take the new address by themselves |   |
| <a id="l-070"></a>L-070 | The ordered quantity of a sale order line cannot be decreased below the amount already delivered. Instead, create a return in your inventory. | [sale_order_line.py:435](../../addons/sale_stock/models/sale_order_line.py#L435) | Same | Order Lines › Quantity |   | UF:SALES-10.7 |

## Technical, not counted

| No. | Odoo 19 | Where in Odoo | Why |
|---|---|---|---|
| L-064 | You must set a Vendor Location for this partner %s | [purchase_order.py:364](../../addons/purchase_stock/models/purchase_order.py#L364) | A vendor without a location; see the places of a contact |
