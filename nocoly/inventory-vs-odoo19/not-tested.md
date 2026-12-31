# Same as in Odoo, but not tested

[Back to the overview](README.md). 7 items. They stand in the app and look like Odoo's, but no test shows that they work: nobody ran into the refusal, used the filter, printed the sheet or opened the list in a test. They are part of the acceptance test (part 8).

| No. | Odoo 19 | In EMS | Remark |
|---|---|---|---|
| [A-077](a-menus-and-settings.md#a-077) | `stock_move_email.stock_move_email_validation` | Companies › Email Confirmation | Switched off on purpose until Li Wei decides; the e-mail with the switch on is not tested |
| [H-107](h-places-and-packages.md#h-107) | Carrier `stock.package.type.package_carrier_type` | Package Types › Carrier | Tried with a made-up courier; a real booking needs an account |
| [H-113](h-places-and-packages.md#h-113) | Carrier Code `stock.package.type.shipper_package_code` | Package Types › Carrier Code | Tried with a made-up courier; a real booking needs an account |
| [J-044](j-delivery-methods.md#j-044) | Insurance Percentage `delivery.carrier.shipping_insurance` | Delivery Methods › Insurance Percentage | Passed on to EasyParcel, FedEx, DHL Express and UPS, as a percentage of what the customer pays; not tried with an account. Not yet for Delyva |
| [N-037](n-prints-and-rights.md#n-037) | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | Role Inventory User | Reads the lines of the orders |
| [P-042](p-paid-parts.md#p-042) | Label of the courier as PDF or ZPL, one for each package | Courier Shipments › Label (PDF) | Not tried: a label needs an account, for DHL Express and UPS also the key of the app in HAP API 3.0. That a picture of UPS becomes a PDF was checked |
| [P-077](p-paid-parts.md#p-077) | Scanners that type like a keyboard (Zebra, Honeywell, Datalogic, USB, Bluetooth) | Barcode › Scan Screen | The box takes what is typed and Enter; no scanner was tried |
