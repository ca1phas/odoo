# wp: Point of Sale as a module of the deck: finished 25 December 2026, 18:50 app time
**To publish:** `S/deck/wp/dist/bundle.js`, 1369057 bytes, 2026-12-25 10:38:56.7 UTC, sha256 7d392f8d6228c0b1, 16 modules. No source is newer. Nothing pushed, no view, role or workflow touched. Browser gc is closed. Picture of eight screens: `S/deck/shots/pos-module.jpg`.
**To merge into plugin** (nobody changed plugin since the copy: every difference is mine): `src/modules/pos.js`, `src/modules/register/` (the colleague's finished till, checksum 3943bbe714a4c7f9, unchanged), `src/modules/dash/pos{Dashboard,Cash,Parts,Reports,Details,PriceCheck,Register}.js`, both index files, `engine/targets.js`, and the engine files below. Then resolve.mjs. The view needs only its name, *Point of Sale*; the list of the setting *module* has no entry `pos` yet.

## Engine changes (small, for every module)
1. `form.buttons.own: [{ label, desc, for, if, more, to, give, dash }]`: a button of the module itself. `for`: stands in for that button of the app, and only while the app allows it. `to`: opens an action and hands the record over (`mem.from`). `dash`: opens a window of dash/index.js. (Form.js, App.js)
2. A tab `{ part: 'name' }` is drawn by a component of dash/index.js. (Form.js)
3. A stat button `{ ws, where, tally: true }` counts, hides at 0, opens the record when there is one; `groups` opens its list grouped. (Form.js, Screen.js, App.js)
4. A module may have `start()`: where to begin (?pos=<terminal id>). (App.js)
5. New is not offered where the app has switched its own New button off: Product Variants in 7 modules. (hap/schema.js, its cache renamed)
6. Escape closes the window in front only. (kit.js)
7. resolve.mjs checks the names of 1 and 3.

## Checked
- check.mjs with forms: **pos 58 screens, no fault** (three times; once on the development build, before the last repairs: no React warning). With the changed engine: sales 56, contacts 10, crm 37, inventory 99, purchase 44, project 81, no fault. After that only: Escape, the cash windows, Invoice moved behind More; pos ran again before the last of these. Not run again: the other nine modules.
- Numbers: 8 numbers on shop cards, 16 stat buttons, 5 figures of the report = the lists they open. Sales Details of 24 Dec (net 1,196.48) and of 20-24 Dec for one shop (1,645.65) = sums made without the page.
- Till, on my shop: card 4.62 (00496) · cash 36.74 of 50.00, change 13.26 (00497) · from its form, refund of one tea and the mug, -32.12 cash, return WH/IN/04038 done (00498) · unpaid order paid by card 13.86 (00499) · cash 6.60 (00504) · unpaid order: to the till, back to its form, cancelled (00506) · unpaid refund lowered from 2 to 1 by Edit, paid out (00507) · left with an order on it and found again as it was.
- Sessions: opened by coins and by a sum, from the card and from inside the till; cancelled; closing refused with an unpaid order; beyond the limit counted again (00119, -0.02) and accepted as manager (00123, -6.00); exact (00122, 00124); a cash move made while the window stood open is noticed. **All closed and posted, orders Posted, stock Done. No failed or stopped run since 17:50.**
- Receipt, slip and A4 report: what goes to the printer was read, nothing was printed. 1440, 1024 and 390 px looked at.

## The old page's sixteen menus: where each thing is now
| Old menu | Its buttons and contents | Now |
|---|---|---|
| Register | card per terminal, status, session, today, search, reload | Dashboard: card per shop with session, opened by and when, opening, sold, today, not paid, last closing, seven days; search bar; gear › Refresh |
| | Open register, last terminal marked | Open Register / Continue Selling; several terminals: arrow beside it, the last one used first; form of a terminal › Open Register |
| | + New terminal, Edit | card › ⋮ › New Terminal, Terminals; Configuration › Terminals (also last order, today's orders and sales, default customer) |
| Sessions | Open session, Count cash & start | Open Register, one window *Opening Control* |
| | Go to register, Close & reconcile, View session | Continue Selling, Close, the session's name on the card |
| | count by coins, typed total, note, difference | same, and = (as expected), card counts, limit, manager's accept, unpaid orders as links |
| | history; window with figures, payments by method, orders, Print | Orders › Sessions; its form, tabs Cash Control, Orders, Payments, Counted by Method, Cash In / Out; More › Sales Report › Print, Slip |
| Orders | search, states, Today / 7 / 30 days / all | filters of the search bar (opens with all orders, was 30 days) |
| | Refund, Take payment, Pay out refund | the same three on the form, to the till |
| | Cancel order | Cancel Order (the app's button) |
| | Notes | Edit; tab Notes. A posted order's notes are locked by a rule of the app; the old page wrote round it |
| | Receipt | More › Print Receipt |
| | quantity of an unpaid refund | Edit, the line in the app's window |
| | refund of, refunds, lots, notes of lines, delivery and its error | stat buttons; under each product; field Delivery and a banner |
| Payments | methods, days, sums by method, reference | Orders › Payments, grouped by method with sums; same filters. A line opens the payment, its button Order the order (one press more) |
| Deliveries | To process, Done, Cancelled, All; order; four buttons; products, lots | Orders › Deliveries; stat button Till Order; Mark as To Do, Check Availability, Validate, Cancel Transfer on the form; tabs Operations, Detailed Operations |
| Reports | days, custom, shop, four figures, hours, methods, products, categories, cashiers, sessions, Print | Reporting › Sales Details, also several shops, one cashier, taxes, discounts, every product; Session Report; Orders (graph, pivot). Payments stand after change, not as tendered |
| Customers | list, form, purchase history | Orders › Customers; tab Point of Sale, stat button PoS Orders |
| Products | Products, Variants & barcodes, Combos, Combo items | Products › Products, Product Variants (Barcode), Combo Choices (items inside, button Products lists them) |
| | Product categories, POS categories | Configuration › Products |
| Pricing | Pricelists with rules, All rules, Price checker | Products › Pricelists, Price Rules, Price Check (the till's own sums) |
| Terminals, POS Configs, Payment Methods, Presets, Coins & Bills, POS Notes, Printers | list, + New, Edit, Delete | Configuration › Terminals, Point of Sales, Payment Methods, Presets, Coins/Bills, Note Models, Preparation Printers. Delete is in the app's own window (···), as everywhere in the deck |
New beside it: E-Invoice Requests (Orders), run by the app since yesterday and on no page before.

## Doubtful, or missing
- **Not tried with a restricted role** (POS Cashier, POS Manager): only as administrator.
- Invoice and Send Receipt stand behind More and were not pressed. Invoice runs at once, without a question, and the invoice of a till order goes on to LHDN.
- The app shows its buttons *Register Payment*, *Refund*, *Validate Order* in no view, so the server does not offer them; the deck's three buttons ask the same conditions themselves.
- In the till, a product name of two lines runs into the price on its tile (the till's own style, left as it is).
- Not in EMS, so not in the menus: Settings of Odoo's point of sale.

## Records made, all mine
Journals *TEST UAT POS Deck drawer* · POS Payment Methods *TEST UAT POS Deck cash* · POS Configs *TEST UAT POS Deck shop* 9dd322af (it also uses TEST UAT POS Card) · POS System *TEST UAT POS Deck till one* 36321a40, *till two* 466599d3 · Coins & Bills *TEST UAT POS Deck RM50, RM10, 20 sen* · sessions POS/2026/00119, 00122, 00123, 00124 (00121 cancelled) with their orders, payments, transfers and entries · two cash moves *TEST UAT DECK …*. Snapshots of 19 Point of Sale worksheets in uat/snap were read again (fields and buttons).
Helpers: `S/deck/tmp-wp` (build.sh, check.sh <module>, run.sh + h.js, sync.sh copies the till, sums.py, undef.cjs, dev-build.cjs).
