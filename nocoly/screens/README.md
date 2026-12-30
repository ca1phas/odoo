# Own screens: the code in custom fields

Eleven screens of EMS are written in code inside a custom field of a worksheet. The app holds the original; these files are copies, so that
the code can be read, compared and brought back. `python3 nocoly/screens/get.py` makes the copies again and says which ones changed.

| Screen | Where in EMS | File |
|---|---|---|
| The till | POS Terminals › *Terminal Cashier Screen* | `pos-terminals.terminal-cashier-screen.jsx` |
| Sales report of one session | Sessions › *Daily Sales Report* | `sessions.daily-sales-report.jsx` |
| Sales report of any period | Sales Details › *Report* (the same code as the one above) | `sales-details.report.jsx` |
| Barcode scanning | Barcode › *Scan Screen* | `barcode.scan-screen.jsx` |
| Product availability | Transfers › *Product Availability* | `transfers.product-availability.jsx` |
| Missing parts | Repair Orders › *Missing Parts* (26 Dec 2026; the same card as *Product Availability*: change both together) | `repair-orders.missing-parts.jsx` |
| Label file for a ZPL printer | Label Prints and Packages › *ZPL File* (the same code twice) | `label-prints.zpl-file.jsx`, `packages.zpl-file.jsx` |
| Stock report, forecast of a product, routes of a product (one code, three screens; the name of the record says which one is drawn) | Stock Report › *Report* | `stock-report.report.jsx`, written in the parts of `stock-report/` |
| Where a lot or a transfer came from and went to (the same code twice; the constant `KIND` says which one) | Lots & Serial Numbers and Transfers › *Traceability Report*, opened by the button *Traceability* | `lots-serial-numbers.traceability-report.jsx`, `transfers.traceability-report.jsx` |
| Why and when a rule orders, its vendors and the other warehouses | Reordering Rules › *Replenishment Information*, opened by the button of the same name | `reordering-rules.replenishment-information.jsx` |
| What a stock rule does | Stock Rules › *What This Rule Does* | `stock-rules.what-this-rule-does.jsx` |

- **To change one:** in EMS, worksheet › form editor › the field › edit the code. Then run `get.py` and commit, so that the copy stays right.
- **The component must stay the first declaration of the file**: HAP renames the first declared name. A helper that other functions use as well
  stands beside them, not inside the component; inside, they cannot see it and the screen stays empty (`BUILDING.md` › *Dates*).
- The two sales reports are changed together, and so are the two ZPL files and the two traceability files.
- **Stock Report:** change a part in `stock-report/`, run `join.py`, and put the joined text into the field.
- *Replenishment Information* writes only *Vendor*, *Route* and the manual quantity of the rule, and presses *Order*. *What This Rule Does* writes nothing.
- The Point of Sale page of the Operation Deck has its own copy of the till's selling part: `nocoly/deck/src/modules/register/`. A change of the till
  is copied there too.

The view plug-ins (whole pages) are elsewhere: *Operation Deck* in `nocoly/deck/`, the earlier *Point of Sale* in
`nocoly/pos/mdye_view_6aebdcdffe0c0b51fb913b7f/`. EMS uses no other plug-in (read on 25 December 2026: 210 worksheets, 17 plug-in views).
