# Point of Sale: the selling screen for the Operation Deck (second round, 25 December 2026, 16:55 to 18:10)

**In short.** The Register now does what the real till does since this afternoon (field version 47): barcodes of packs (POS-B8), orders by time (POS-B9),
goods back without a receipt and exchanges (POS-B11), Return Mode (POS-B10). It stands on its own in `register/`, for the deck. Nothing was pushed or
published. The version that is live is still this morning's (SHA-256 `7e70fdd8…`, published 14:03).

## What is where

| Path | What it is |
|---|---|
| `register/` | The selling screen for the deck: `index.js`, `till/`, `hap.js`, `till.css`, `css.mjs` (makes the styles), `README.md` (props) |
| `src/POSTerminal.js`, `src/till/` | The source of it. `python3 _t/mkreg.py`, then `node register/css.mjs`, makes `register/` again |
| `_t/apply89.py`, `_t/apply1011.py` | The till's own replacements, made here: 61 as they are, 10 adapted, each with its reason |
| `src/lib/form.js`, `src/ui/RecordForm.js`, `src/ui/RelationPicker.js`, `src/lib/fields.js`, `src/hap.js` | The old plug-in's create windows follow the worksheet (POS-B2, POS-B23). Not needed any more: the deck uses HAP's own window |
| `src/modules/Orders.js` | The old page Orders also hands over an exchange or a return that was left unpaid |
| `_t/` | My scripts, trial builds and copies. Not part of the delivery |

Between "reading and writing" and "UI", about 590 of 632 lines are the live script's own.

## Where the register is another than the real till

- **Two faults of the scanner are repaired here. The first is still in the live till:** choose a preset with Return Mode, go back to *No preset* and scan: the
  article stands at -1 and the order pays out. The scanner keeps the old preset. Repair in the script, line 743: `cart, refundOf]` becomes `cart, refundOf, presetId]`.
  The second only concerns this register: hidden behind another page, nothing kept it from taking what is scanned there. Now it takes scans only when it is in front.
- The hint of Return Mode names this view's Refund button. The time window has its own line for an error. The receipt shows the time beside the preset.
- As this morning: no Tip, no Discount on the whole sale, no Note on a line, no choice of price list, no Invoice, no email, a shorter receipt.
- Printing now brings only the receipt on any page. Before, everything around it was hidden and the receipt was cut at the height of the screen.

## Tests in the live app

`register/` was tested twice: alone in the deck's frame and styles (`_t/harness`), and in the old plug-in in place of its own copy (`_t/mkold.sh`). Terminal
*TEST UAT POS Plug-in Till*, next to the real till *TEST UAT POS Till*. Session POS/2026/00118, closed.

| Step | Seen | Record |
|---|---|---|
| Products, prices and tabs against the real till | The same 60 tiles and 5 tabs | – |
| 6 orders on both tills: packs, a pack with a lot, exchange, goods back at 10% off, Return Mode, a set | Same lines, totals and pay screens | – |
| A serial number that comes back, quantity 0 | Same windows and refusals on both | – |
| Alone in the deck's frame: tea, cash | 4.60, Rounding -0.02 | POS/2026/12/00483 |
| Pack of 6 and one mug scanned, a tea, cash; an unknown code | 7 mugs, 197.10, Rounding -0.02; "No product with barcode" | 00484 |
| Order for 18:40, card; Payment without a time | Paid 4.62, time on the order and receipt; the time is asked for | 00485 |
| 18:40 filled from both tills while an order for it was open | "18:40 is full by now", nothing saved; full in the list; paid for 19:00 | 00486 |
| Parked order for 18:40 taken back, 50.00 in cash | Time kept, change 22.50 | 00487 |
| Refund of 2 of the 7 mugs, cash | 55.00 paid out | 00488 |
| A tea back without an old order, cash | 4.60 paid out, Rounding +0.02 | 00489 |
| Exchange: M and a tea out, S back, card | The customer pays 4.62 | 00490 |
| Exchange: S out, 2 mugs back, cash; 3.00 tried first | 11.00 paid out; 3.00 cannot be validated | 00491 |
| Return Mode: mug and honey with its lot, card | Both at -1, +/- refused, 45.50 paid out | 00492 |
| An exchange left unpaid on purpose, paid out from the page Orders | 2.00 paid out, nothing due | 00493 |
| Eat in with service charge, 5% off a shirt, 100.00 in cash; printed | 58.55, change 41.45; one page with only the receipt | 00494 |
| Alone in the deck's frame: honey with its lot and a tea, 50.00 in cash; printed | 40.60, change 9.40; only the receipt | 00495 |
| Closing: drawer counted | 453.25, difference 0.00 | POS/2026/00118 |
| Read back: stock of 6 articles, 13 orders | As worked out by hand; all Posted, nothing due, Delivered | – |
| Closing entries | 342.21 and 118.10, both Posted and Paid | POSC/2026/00048, RPOSC/2026/00023 |
| Run history: 56 POS workflows, 183 of invoices, transfers, stock and payments | No failed or stopped run | – |
| Styles | All 188 rules stand under `.pos-till`; the deck's bar is unchanged | – |

Not tried: other roles than an administrator, a real receipt printer, small screens, a return with a serial number that is really outside the shop.
After the last sale only the two scanner repairs were made; they were tried without selling.

## The create windows of the old plug-in (POS-B2, POS-B23)

Written before the change of plan. The 15 windows were read empty beside the normal forms: the same fields are required, the same start values stand in them
(checked without a difference), and *Journal* offers the same 9 journals. No record was saved through them. `node _t/form.test.js`: 78 right, 0 wrong.

---

# First round, the morning: the Register and the page Orders work like the shop's real till

25 December 2026. Base: the source of version 1.0.1. Published at 14:03 (SHA-256 `7e70fdd8…`). What it says about goods back, the +/- key and Return Mode
is overtaken by the second round above.

**In short.** The page Register had an old copy of the till's logic. It now runs the same logic as the real till, which is the script in the
field *Terminal Cashier Screen* of *POS System*. The page Orders had a second way of paying, without cash rounding. It now hands its orders over to
the Register. This repairs POS-B18, POS-B19 and POS-B20. The look and the other 14 pages stay as they were.

## Files

| File | What changed | Why |
|---|---|---|
| `src/till/names.js` (new) | The real till's list of worksheets, fields and options, copied as it is | One set of names for both tills |
| `src/till/sums.js` (new) | Its sums: prices, taxes, combos, cash rounding. Copied as they are | Same result to the sen |
| `src/till/basics.js` (new) | Its small helpers, copied as they are | Used by the two above |
| `src/POSTerminal.js` | From "reading and writing" to "UI": the real till's functions in place of the old ones. Below "UI": this view's own screens, changed only where the result is another | The three findings, and what follows from them |
| `src/modules/Orders.js` | *Refund*, *Take payment* and *Pay out refund* open the Register. Its own payment window and refund are gone. The totals show *Rounding* | One place where money is taken and given back |
| `src/modules/Register.js`, `src/App.js`, `src/ui/nav.js` | An order can be handed over; the register of its shop opens | For the three actions above |
| `src/modules/orderShared.js` | Five names nobody uses any more are gone | They belonged to the old payment window |

Nothing else in `src` changed. Of the 1,009 lines of `POSTerminal.js`, 832 are the real till's own lines and 177 are not (mostly this view's screens).
The diff is still long (about 1,900 lines), because the old logic had to go.

**When the real till changes:** copy the changed function into the same place here. `_till_live.js` is the script as it was on 25 December; it is
only for reading and is not built in.

### Where a copied function was adapted

- Reading and saving go through this view's `callWs`; the user comes from `currentUser()`.
- `load` leaves out what only the real till's receipt, coins and notes need.
- `validate` has no invoice step and gives its result to this view's receipt.
- A refund of a sale that was sent to MyInvois is refused here, with the advice to do it on the Register tab, where Invoice can be ticked.
- The hint for goods without a receipt names this view's Refund button.
- An order that was left unpaid can be opened and paid (`pickUnpaid`). The real till has no such function. For it, `validate`, `emptyOrder`, the check
  of the cash step and the saving of the cart ask for `unpaid` or `was`; without such an order these places do what the real till does.

## What gave the cashier another result

| Part | Version 1.0.1 | Now, as on the real till |
|---|---|---|
| Products (B18) | All 220 products and parts | Only products ticked *Available in POS*, and only the shop's categories when it restricts them |
| Tabs (B18) | Product categories | POS categories with their colours; a category inside another opens under it |
| Sizes (B18) | One tile per size, at the product's price | One tile per product; the size is asked for and its extra price counts |
| Sets (B18) | Not found | Sets with their choices, the free ones and the extra ones; *Choices* changes a set on the order |
| Price lists | Only the customer's, with simpler rules | The preset's, the customer's or the shop's, with quantity, dates and margins |
| Taxes | Only the first tax of a product | All its taxes, taxes inside the price, fiscal positions |
| Service charge | One line with one tax | One line per tax group |
| Cash (B19) | Not rounded | Rounded as the shop says, for sales, refunds and change. The order gets *Rounding* |
| On account | Accepted without a customer | Asks for the customer and shows what the customer owes |
| Park (B20) | Kept the customer and the price list | An empty order, as the terminal starts. Parked orders open in both tills at the same total |
| Goods back (B10, B11) | +/- key led to an order nobody could pay; a returns preset changed nothing | No +/- key; the screen says why it cannot be paid. A returns preset opens the sales to refund |
| Refund | An unpaid refund order was made at once and could block the closing | The order is made when the refund is paid. It takes back its share of a discount |
| Lots and serials | Also those of other places, or not on hand | Only what is on hand in this shop, with the expiry date |
| A sale that fails | Its records were deleted | The order is cancelled, and what was entered stays on the screen |
| Session | Only looked for one in progress | Also says when the opening cash must be counted or the session is being closed |
| Page Orders: Refund | Made an unpaid refund order at once, paid out to the sen | Opens the Register with the refund loaded |
| Page Orders: Take payment, Pay out refund | Own window: no rounding, a card could pay too much | Opens the Register's pay screen for that order, with all its checks |
| Opening the register | More than 46 seconds (it read every record by itself) | 5.5 seconds |

POS-B16 (cash in and out while a session is being closed) does not apply: this view has no cash in and out.

## Tests

In the live app on 25 December. The browser got my build in place of the published file, and the checksum of what it ran was compared. Nothing was
published. The first round (13:12 to 13:37) ran the build before the page Orders was changed (SHA-256 `f260006b…`). The second round ran the final
build and repeated the main steps of the Register. Terminals: *TEST UAT POS Plug-in Till* (new, in this view) next to *TEST UAT POS Till* (real till).

| Step | Expected | Seen | Record |
|---|---|---|---|
| Catalogue and tabs of the shop | As on the real till | The same 59 tiles and 5 tabs. T-shirt L 50.00, Gift set there, no Tip | – |
| The same on the kiosk, which sells only Food | As on the real till | The same 3 products, 2 tabs | – |
| 9 different orders on both tills | Same lines, total and cash asked | All 9 the same | – |
| 1 Tea, cash | 4.60, Rounding −0.02 | 4.60, −0.02, balance 0.00 | POS/2026/12/00440 |
| 1 Tea, card | 4.62 | 4.62, no rounding | POS/2026/12/00441 |
| Member, Mug, Park, then Coffee | No customer, Coffee 6.00 | No customer, 6.00 | – |
| That order opened in the real till, 10% off, parked, taken back here, paid | 19.80 | 19.80 | POS/2026/12/00442 |
| Set, T-shirt L at 5% off, 2 Tea, member, Eat in, 200.00 in cash, on both tills | Same order saved | 118.76, Rounding −0.01, change 81.25. About 320 stored values compared: only the order number differs | …00443 (here), …00444 (real till) |
| Refund of the Tea in cash | 4.60 paid out | 4.60, Rounding +0.02 | POS/2026/12/00445 |
| Refund of 00442 and 00443 loaded on both tills | Same lines | The same | – |
| Honey with its lot, card | Lot kept | Paid 18.00, one lot record | POS/2026/12/00446 |
| Quantity 0 · on account without customer · card above the total · 4.62 in cash | Refused, with the reason | Refused, with the reason | – |
| A payment that cannot be saved (forced in my browser) | Order cancelled | Cancelled, goods still on the screen | POS/2026/12/00447 |
| The same, and the screen closed before the order was cancelled | Cancelled when the register opens next | "Unfinished order … was cancelled" | POS/2026/12/00448 |
| Terminal with its own customer and preset, Park | Both are back on the new order | Both back | – |
| Closing on the page Sessions | Drawer 767.20 | 767.20, difference 0.00 | POS/2026/00110 |
| Closing entries | Rounding 0.04 and 0.02 on *Cash Rounding Loss* | 284.52 and 4.60, both posted and paid | POSC/2026/00042, RPOSC/2026/00019 |
| Run history of the POS, accounting and stock workflows | None failed or stopped | None | – |
| The other 15 pages of this view | Open without an error | All open, no error | – |

### The page Orders, second round (13:45 to 14:02, session POS/2026/00111)

| Step | Expected | Seen | Record |
|---|---|---|---|
| Take payment of an unpaid Tea, cash | 4.60, Rounding −0.02 | 4.60, −0.02, balance 0.00 | POS/2026/12/00449 |
| Take payment of another, card; the first try refused on purpose | Stays unpaid, then 4.62 | "is still unpaid", rounding 0.00; then paid 4.62 | …00450 |
| Refund of 00449 from the page, cash | 4.60 paid out | 4.60, Rounding +0.02 | …00451 |
| Pay out an unpaid refund that the app's own Refund button had made | 4.60 paid out | 4.60, Rounding +0.02 | …00452 |
| An order with 2.00 already paid by card, the rest in cash | 4.60 of 4.62 | "paid before" 2.00, cash 4.60, Rounding −0.02 | …00453 |
| Refund while goods are on the screen | Refused, goods stay | "Finish, park or clear the order on the screen first." | – |
| No register used here before · another shop's register open | Asks among the shop's terminals · opens the shop's last one | Both so | – |
| Back to Orders, then Cancel order on the page | Cancelled, no payment | Cancelled | …00454 |
| The Register again: 59 products, 2 orders on both tills, Park, a sale with change | As on the real till | The same; change 6.30 | …00455 |
| List and details; the order window on Payments, Customers and Deliveries; all pages | Open without an error | All open, no error | – |
| Refund from Deliveries while no session is open | Loaded, cannot be paid out | Loaded; "Open a session for this POS before taking payment." | – |
| Closing on the page Sessions | Drawer 770.90 | 770.90, difference 0.00 | POS/2026/00111 |
| Closing entries and run history | Posted, none failed | 19.52 and 9.20 posted; no failed or stopped run | POSC/2026/00043, RPOSC/2026/00020 |

## Still different from the real till

- Not in this view: Discount on the whole sale, Tip, Note on a line, choosing a price list, Invoice, receipt by email, adding or changing a
  customer at the till, the layout for small screens. An order parked in the real till with a discount or a note keeps it here.
- The receipt is this view's shorter one: no company address, no tax number, no tax per kind, no code for an e-invoice.
- Sessions are opened, counted and closed on this view's page Sessions. It has no cash in and out and no count per payment method, and a session
  that is already being closed can only be looked at there.
- An order that was left unpaid can be taken and paid here, from the page Orders. The real till only lists it as "Not paid".
- Gone from the page Orders, as on the real till: the optional card reference and taking only a part of the money. Payments made before are kept and counted.
- An order is paid in a register of its own shop. A shop without a terminal needs one first; the page says so.
- In both tills: if one terminal is open twice at the same moment, each screen has its own list of parked orders, and the last one saved wins.
- *Discount* and *Service Charge* at 0.00 stand among the products of both tills, because they are ticked *Available in POS*.

## Build and publish

Build and look at the result only:

```
npm ci
npx --yes mdye-cli@0.1.5 build
```

Publish (sign in first; `push` builds again and submits the version):

```
npx --yes mdye-cli@0.1.5 auth
npx --yes mdye-cli@0.1.5 push -m "Register and Orders work like the real till: products, prices, sets, cash rounding, Park"
```

Then release the submitted version on Nocoly under Plugin > View > Point of Sale. It goes to the whole organisation. Do it when no register is in
use: a refund that is open on a screen of 1.0.1 has to be cancelled by hand on the page Orders.

`dist/bundle.js`: 504,928 bytes, SHA-256 `7e70fdd8125f94df23e9c7c06217ef60b280884303e76c6d6a0e314c03941092`. The untouched source, built the same
way, gives the program that is live now; only Babel's own helper functions differ, because the build tool brings a newer Babel.
