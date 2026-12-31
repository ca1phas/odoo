# Same as in Odoo, but not tested

[Back to the overview](README.md). 3 items. They stand in the app and look like Odoo's, but no test shows that they work: nobody ran into the refusal, used the filter, printed the sheet or opened the list in a test. They are part of the acceptance test (part 8).

| No. | Odoo 19 | In EMS | Remark |
|---|---|---|---|
| [A-077](a-menus-and-settings.md#a-077) | `stock_move_email.stock_move_email_validation` | Companies › Email Confirmation | Switched off on purpose until Li Wei decides; the e-mail with the switch on is not tested |
| [N-037](n-prints-and-rights.md#n-037) | Stock User Sales Orders Line `sale_order_line_rule_stock_user` | Role Inventory User | Reads the lines of the orders |
| [P-077](p-paid-parts.md#p-077) | Scanners that type like a keyboard (Zebra, Honeywell, Datalogic, USB, Bluetooth) | Barcode › Scan Screen | The box takes what is typed and Enter; no scanner was tried |
