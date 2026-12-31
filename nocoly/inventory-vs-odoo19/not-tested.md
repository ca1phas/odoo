# Same as in Odoo, but not tested

[Back to the overview](README.md). 16 items. They stand in the app and look like Odoo's, but no test shows that they work: nobody ran into the refusal, used the filter, printed the sheet or opened the list in a test. They are part of the acceptance test (part 8).

| No. | Odoo 19 | In EMS | Remark |
|---|---|---|---|
| [A-077](a-menus-and-settings.md#a-077) | `stock_move_email.stock_move_email_validation` | Companies › Email Confirmation | Switched off on purpose until Li Wei decides; the e-mail with the switch on is not tested |
| [C-068](c-transfers.md#c-068) | Cancel `stock.picking.cancel_shipment` | Transfers › Cancel Shipment | Built and tried up to the answer of the courier; a real booking needs an account |
| [C-072](c-transfers.md#c-072) | Print Return Label `stock.picking.print_return_label` | Transfers › Print Return Label | Built and tried up to the answer of the courier; a real booking needs an account |
| [C-073](c-transfers.md#c-073) | Send to Shipper `stock.picking.send_to_shipper` | Transfers › Send to Shipper | Built and tried up to the answer of the courier; a real booking needs an account |
| [H-107](h-places-and-packages.md#h-107) | Carrier `stock.package.type.package_carrier_type` | Package Types › Carrier | Built and tried up to the answer of the courier; a real booking needs an account |
| [H-113](h-places-and-packages.md#h-113) | Carrier Code `stock.package.type.shipper_package_code` | Package Types › Carrier Code | Built and tried up to the answer of the courier; a real booking needs an account |
| [J-009](j-delivery-methods.md#j-009) | Get rate `choose.delivery.carrier.update_price` | Orders › Add Shipping (asks the courier when the method is added) | Built and tried up to the answer of the courier; a real booking needs an account |
| [J-044](j-delivery-methods.md#j-044) | Insurance Percentage `delivery.carrier.shipping_insurance` | Delivery Methods › Insurance Percentage | Passed on to EasyParcel; not tried without an account. Not yet for Delyva |
| [N-037](n-prints-and-rights.md#n-037) | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | Role Inventory User | Reads the lines of the orders |
| [P-013](p-paid-parts.md#p-013) | Account, service, package type, weight unit, label size of each courier | Delivery Methods; Package Types; the account in the Integration Center | Built and tried up to the answer of the courier; a real booking needs an account |
| [P-020](p-paid-parts.md#p-020) | Cancel the shipment at the courier, send it again | Transfers › Cancel Shipment, Send to Shipper | Built and tried up to the answer of the courier; a real booking needs an account |
| [P-042](p-paid-parts.md#p-042) | Label of the courier as PDF or ZPL, one for each package | Courier Shipments › Label (PDF) | Built and tried up to the answer of the courier; a real booking needs an account |
| [P-062](p-paid-parts.md#p-062) | Price asked from the courier on the order (Get Rate) | Orders › Add Shipping | Built and tried up to the answer of the courier; a real booking needs an account |
| [P-069](p-paid-parts.md#p-069) | Return label of the courier | Transfers › Print Return Label | Built and tried up to the answer of the courier; a real booking needs an account |
| [P-077](p-paid-parts.md#p-077) | Scanners that type like a keyboard (Zebra, Honeywell, Datalogic, USB, Bluetooth) | Barcode › Scan Screen | The box takes what is typed and Enter; no scanner was tried |
| [P-078](p-paid-parts.md#p-078) | Shipment sent to the courier at Validate; tracking number and label come back | Transfers › Validate; Courier Shipments | Built and tried up to the answer of the courier; a real booking needs an account |
