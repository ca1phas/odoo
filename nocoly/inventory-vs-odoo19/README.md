# Inventory: Odoo 19 compared with EMS

28 December 2026. Asked for by Li Wei (Module Owner, Inventory): EMS Inventory shall be able to replace Odoo 19 Inventory completely, the paid functions too. So this list starts from Odoo and not from what we have built. Every menu, setting,
screen, button, filter, field, print, refusal, warning and automatic action of Odoo's Inventory was written down first, and then looked for in EMS. EMS was only read for it; nothing in the app was changed.

## Result

| Result | Items | Meaning |
|---|---|---|
| **Same** | 846 | EMS does the same. The list names the test that shows it; 65 have no test yet |
| **Different** | 437 | The function is there and works in another way, or stands in another place |
| **Missing** | 323 | Not in EMS |
| **Other module** | 101 | It belongs to Products, Sales, Purchase, Invoicing, Contacts, Manufacturing or Maintenance. 41 are there, 60 are not there or were not compared: [list](other-modules.md) |
| Not sure | 0 | Every open question was settled in the source, in the app or in the tests |
| **All** | **1,707** | 99 more are technical (a *Discard* button, the label of a unit) and are not counted |

What to do with the 437 + 323 items that are different or missing (a proposal, except where the list says "decided"):

| | Items |
|---|---|
| Part 3A: quantities, dates and documents as in Odoo | 24, and 5 that wait for Casimir's answer |
| Part 3B: screens, reports and prints | 256 |
| Part 4: higher limits | 6 |
| Part 5: couriers and tours | 38 |
| Part 5, only finding out: a cloud service for printers and scales | 3 |
| Part 6: barcode database, text messages, scan screen | 27 |
| Part 7: Quality | 16 |
| Delivery e-mail, a task of its own, switched off on purpose | 1 |
| Decided: one app for each company, so several companies in one app are not supported | 56 |
| Later, when a customer needs it | 137 |
| Leave as it is | 188 |

## The files

| File | What is in it |
|---|---|
| [`missing-and-different.md`](missing-and-different.md) | The 437 + 323 items by topic and importance. **Work from this one** |
| [`new-company.md`](new-company.md) | What a new company sets up from zero, and what is still fixed in EMS: what Odoo does, and whether to change it |
| [`found-by-name.md`](found-by-name.md) | Where a workflow, a rule or a screen finds a record by its name |
| [`not-tested.md`](not-tested.md) | The 65 items that are called "same" without a test, for the acceptance test |
| [`other-modules.md`](other-modules.md) | The 101 items of other modules |
| [`tests.md`](tests.md) | The tests that are named as evidence |
| [`all-items.csv`](all-items.csv) | All items in one table, for a spreadsheet |
| [`source/`](source/) | The data behind these pages and the script that makes them, see [below](#keeping-it-up-to-date) |
| One file for each area, below | Every item with its place in Odoo's source, its place in EMS, the result, the difference and the evidence |

| Area | Same | Different | Missing | Other module | Technical | All |
|---|---|---|---|---|---|---|
| [A. Menus and settings](a-menus-and-settings.md) | 29 | 27 | 22 | 8 | 0 | 86 |
| [B. Operation types and overview](b-operation-types.md) | 45 | 25 | 7 | 0 | 1 | 78 |
| [C. Transfers, operations, lines and returns](c-transfers.md) | 188 | 106 | 42 | 4 | 25 | 365 |
| [D. Batches, waves and dispatch](d-batches-and-waves.md) | 54 | 24 | 14 | 0 | 7 | 99 |
| [E. Stock, counts, scrap, relocation and history](e-stock-and-counts.md) | 82 | 58 | 20 | 0 | 19 | 179 |
| [F. Products, Replenish and forecast](f-products-and-forecast.md) | 46 | 41 | 20 | 8 | 5 | 120 |
| [G. Lots, serial numbers and expiry](g-lots-and-expiry.md) | 18 | 14 | 16 | 3 | 0 | 51 |
| [H. Warehouses, locations, putaway, storage and packages](h-places-and-packages.md) | 127 | 54 | 19 | 2 | 12 | 214 |
| [I. Routes, rules, replenishment and dropship](i-routes-and-replenishment.md) | 82 | 27 | 42 | 1 | 6 | 158 |
| [J. Delivery methods and shipping](j-delivery-methods.md) | 49 | 4 | 19 | 1 | 9 | 82 |
| [K. Valuation and landed costs](k-valuation.md) | 34 | 5 | 0 | 43 | 5 | 87 |
| [L. What Inventory adds to Sales, Purchase, Contacts and Companies](l-sales-and-purchase.md) | 38 | 4 | 5 | 22 | 1 | 70 |
| [M. Barcode patterns and GS1](m-barcode-patterns.md) | 0 | 0 | 31 | 0 | 0 | 31 |
| [N. Prints, automatic actions, messages and rights](n-prints-and-rights.md) | 31 | 27 | 26 | 7 | 9 | 100 |
| [P. Paid parts of Odoo: Barcode, Quality, couriers and others](p-paid-parts.md) | 23 | 21 | 40 | 2 | 0 | 86 |
| **All** | **846** | **437** | **323** | **101** | **99** | **1,806** |

| Kind | Same | Different | Missing | Other module | Technical | All |
|---|---|---|---|---|---|---|
| Menus | 24 | 7 | 1 | 5 | 0 | 37 |
| Settings | 5 | 18 | 21 | 3 | 0 | 47 |
| Rights and functions that are switched on | 2 | 11 | 1 | 1 | 0 | 15 |
| Record rules | 1 | 0 | 22 | 1 | 0 | 24 |
| Screens | 73 | 24 | 13 | 3 | 1 | 114 |
| Pages | 1 | 3 | 0 | 1 | 0 | 5 |
| Buttons | 85 | 44 | 18 | 10 | 30 | 187 |
| Actions | 10 | 4 | 1 | 1 | 8 | 24 |
| Filters | 44 | 44 | 17 | 9 | 0 | 114 |
| Groups | 3 | 46 | 21 | 0 | 0 | 70 |
| Fields | 400 | 153 | 117 | 45 | 21 | 736 |
| What happens by itself | 66 | 26 | 6 | 4 | 0 | 102 |
| Refusals and warnings | 97 | 23 | 37 | 15 | 39 | 211 |
| Prints | 12 | 8 | 2 | 0 | 0 | 22 |
| E-mails | 0 | 1 | 0 | 0 | 0 | 1 |
| Timed actions | 0 | 1 | 0 | 1 | 0 | 2 |
| Free dashboard | 0 | 3 | 6 | 0 | 0 | 9 |
| Paid parts | 23 | 21 | 40 | 2 | 0 | 86 |
| **All** | **846** | **437** | **323** | **101** | **99** | **1,806** |

## Missing or different, by importance

### Importance 1: quantities, dates or documents, or a daily job that cannot be done (117 items)

| Topic | Items | Recommendation | What and why |
|---|---|---|---|
| [Days to Purchase, Security Lead Time for Sales](missing-and-different.md#leadtimes) | 4 | Do, part 3A | Two settings that move the dates of purchases and deliveries. Two new fields on Companies, a worksheet of Casimir, asked on 28 Dec: they are added when he says yes |
| [200 numbers, 200 label lines, 100 transfers in one batch](missing-and-different.md#limits) | 3 | Do, part 4 | Odoo has no such limits. Decided on 27 Dec: 1,000 numbers, 1,000 label lines, 300 transfers |
| [Connection to couriers: price, shipment, label, tracking, return, cancel](missing-and-different.md#courier) | 23 | Do, part 5 | Decided on 27 Dec, Delyva first |
| [Text message to the customer when a delivery is done](missing-and-different.md#sms) | 8 | Do, part 6 | Decided on 27 Dec. In Malaysia an SMS with a link is blocked, so WhatsApp or e-mail is worth a look first |
| [Barcode database: an unknown barcode becomes a product with name and picture](missing-and-different.md#barcodedb) | 3 | Do, part 6 | Decided on 27 Dec |
| [Quality: control points, checks, alerts](missing-and-different.md#quality) | 16 | Do, part 7 | Decided on 27 Dec. A paid module of Odoo, all of it is missing |
| [Several routes on one order line](missing-and-different.md#severalroutes) | 3 | Do, part 3A, after the answer | Waits for Casimir's answer (asked in CLAIMS.md) |
| [Several companies in one app](missing-and-different.md#multicompany) | 56 | Decided: stays different from Odoo | Decided on 28 Dec: one copy of the app for each company. A difference from Odoo on purpose: EMS does not support several companies in one app. Nobody is limited to the records of a company, and the workflows take the first company |
| [The day on which a vendor price must be valid](missing-and-different.md#vendorday) | 1 | Later, when a customer needs it | A small difference, only around the first and the last day of a price |

Not counted above, but part of the same work: records that a workflow finds by name or by a fixed id, see [`found-by-name.md`](found-by-name.md) and [`new-company.md`](new-company.md#what-is-still-fixed).

### Importance 2: the work takes longer, or information is missing (314 items)

| Topic | Items | Recommendation | What and why |
|---|---|---|---|
| [Warnings and refusals that are missing](missing-and-different.md#smallchecks) | 10 | Do, part 3A | For example: tracking switched on while there is stock without numbers, rules that lead in a circle, goods of two couriers in one package |
| [The moves before and after a move](missing-and-different.md#chains) | 3 | Do, part 3A | The chain itself is made at once since 28 Dec. Left: a single move does not show the moves before and after it, only its transfer shows the next transfers |
| [Places of a contact (Customer Location, Vendor Location)](missing-and-different.md#contactplaces) | 3 | Do, part 3A | Goods for or from one contact can go to a place of their own, for example a consignment place. Two new fields on Contacts, a worksheet of Casimir, asked on 28 Dec: they are added when he says yes |
| [The order in which routes and rules are tried](missing-and-different.md#routeorder) | 2 | Do, part 3A | The field Sequence exists and is used, it is only hidden |
| [Shipping Policy as the usual setting of an operation type](missing-and-different.md#policytype) | 1 | Do, part 3A | As soon as possible, or all at once: set once for a type instead of on every order. In EMS it stands on the order and on the company |
| [One transfer at every step for all lines of an order](missing-and-different.md#oneperstep) | 1 | Do, part 3A | Found on 28 Dec: with a route on the order lines, three lines make three picks, three packs and three deliveries; Odoo makes one of each |
| [Group the lists by a field](missing-and-different.md#groupby) | 69 | Do, part 3B | HAP can group a view by one field. Proposal: for the lists used most (Transfers, Stock, Moves History, Reordering Rules, Lots). The rest is on the Operation Deck |
| [Ready-made filters](missing-and-different.md#filters) | 45 | Do, part 3B | Most of these can be reached with the general filter or on the Operation Deck. Proposal: add them where a group is added |
| [Window that explains a replenishment: dates, forecast, other vendors, other warehouses](missing-and-different.md#replinfo) | 28 | Do, part 3B | EMS shows the result, not how it came about |
| [Activities on transfers, lots and batches; the person responsible for a product](missing-and-different.md#activities) | 22 | Do, part 3B | Planned to-dos exist for orders, invoices and other documents, not for these. The responsible person of the product is told in Odoo when a replenishment fails or a lot is about to expire |
| [Counts: the lines whose stock changed since, one by one](missing-and-different.md#conflicts) | 13 | Do, part 3B | EMS asks once for all lines |
| [Stock report by product, with the panel of warehouses](missing-and-different.md#stockreport) | 9 | Do, part 3B | On the Operation Deck without that panel; the total of free goods for a product is missing |
| [Forecasted report: graph, pairs of supply and demand, Reserve on a line](missing-and-different.md#forecastreport) | 9 | Do, part 3B | EMS has a list on the product and a page with tables |
| [Product Routes Report and the picture of a route](missing-and-different.md#routesreport) | 8 | Do, part 3B | Decided on 27 Dec |
| [Charts: age of the stock, negative stock, average delay, fill rate](missing-and-different.md#stockcharts) | 7 | Do, part 3B | Decided on 28 Dec. Which goods lie for how long, which balances are below zero, how late transfers are on average, and how much of what was asked for was delivered |
| [Buttons above ticked transfers (Confirm, Check Availability, Validate, Print, Cancel)](missing-and-different.md#massactions) | 6 | Do, part 3B | Only Add to Batch is there; many transfers together go through a batch |
| [Expiration date typed on the receipt, and a sign on expired lots](missing-and-different.md#expirysigns) | 5 | Do, part 3B | In EMS the date is worked out when the lot is made and corrected on the lot |
| [Orders and purchases of a lot](missing-and-different.md#lotorders) | 4 | Do, part 3B | Useful for a recall. Today the orders and purchases of a lot are found through its transfers, one by one |
| [Texts for the warehouse on the picking list](missing-and-different.md#pickdesc) | 4 | Do, part 3B | Three texts on the product: for receipts, deliveries and internal transfers |
| [One traceability report, up and down the chain, with a print](missing-and-different.md#traceability) | 3 | Do, part 3B | The information is there in several lists on the lot; for a recall one report is needed |
| [Reason of a count, also for Apply All](missing-and-different.md#countreason) | 3 | Do, part 3B | Afterwards nobody knows why the stock was changed. Apply All does not ask; Odoo writes the reason on the moves |
| [Another date for a count that is typed later](missing-and-different.md#countdate) | 3 | Do, part 3B | A count of 31 December that is typed in January belongs to December |
| [What a rule does, in words, and who is told when it fails](missing-and-different.md#rulemessage) | 2 | Do, part 3B | A wrong rule is found faster when the screen says in words what it does |
| [Which customer has a lot](missing-and-different.md#lotcustomer) | 2 | Do, part 3B | For a recall |
| [Packs on the picking list (2 boxes of 12)](missing-and-different.md#movepackaging) | 2 | Do, part 3B | The picker takes boxes, not pieces. The number is kept already, it is only not shown |
| [Expiration dates on the delivery slip](missing-and-different.md#expiry-slip) | 2 | Do, part 3B | Needed for food and medicine. The lot knows its date, it is only not printed |
| [Late deliveries as a filter, and a sign on each line](missing-and-different.md#availability) | 2 | Do, part 3B | Product Availability is worked out on the form only, so a list cannot use it |
| [Count without seeing the expected quantity](missing-and-different.md#blindcount) | 2 | Do, part 3B | A count is more reliable when the person does not see the number that should be there |
| [Run the scheduler by hand](missing-and-different.md#scheduler) | 2 | Do, part 3B | The three timed runs cannot be started by a person |
| [Delivery slip: what is still to come](missing-and-different.md#slipdetails) | 1 | Do, part 3B | EMS names the next delivery; Odoo lists the goods |
| [Count sheet for the lines that are ticked](missing-and-different.md#countsheet) | 1 | Do, part 3B | Prints what has to be counted now, instead of a whole location |
| [Who did a movement, in Moves History](missing-and-different.md#doneby) | 1 | Do, part 3B | To see who moved the goods without opening each transfer |
| [Routes of the categories above a product category](missing-and-different.md#parentroutes) | 1 | Do, part 3B | Found on 28 Dec: a route on a category does not reach the products of the categories below it. Until then the route has to be set on each category that needs it |
| [A numbering of its own for the lots of a product](missing-and-different.md#lotseq) | 2 | Do, part 4 | Goes well with 1,000 numbers in one go |
| [Many serial numbers at once on a line](missing-and-different.md#lotpick) | 1 | Do, part 4 | Decided on 28 Dec. Today every number has a line of its own; it is reserved, scanned or typed there |
| [Weight on the scale, with the boxes](missing-and-different.md#shipweight) | 6 | Do, part 5 | A courier's price needs the real weight of a parcel |
| [Customs data (HS code, who pays the duties)](missing-and-different.md#customs) | 3 | Do, part 5 | Only for parcels to other countries |
| [Automatic batches by courier and by weight](missing-and-different.md#autobatch) | 2 | Do, part 5 | When a courier collects: one batch for each courier, up to a weight |
| [The order of the stops in a batch](missing-and-different.md#batchorder) | 2 | Do, part 5 | By hand or by postal code |
| [One tracking link for each parcel](missing-and-different.md#trackinglinks) | 1 | Do, part 5 | Comes with the connection to a courier |
| [Command barcodes (Validate, Cancel, Put in Pack …) and the sheet to print them](missing-and-different.md#commands) | 9 | Do, part 6 | Somebody who holds a scanner does not have to touch the screen. The buttons are there already |
| [Scan screen: add a product by hand, choose the place from a list, a button for a pack](missing-and-different.md#scanadd) | 5 | Do, part 6 | For goods whose barcode is missing or cannot be read |
| [Scan screen: lines of a batch by place](missing-and-different.md#scanbatch) | 1 | Do, part 6 | The picker walks from place to place, not from transfer to transfer |
| [Delivery e-mail](missing-and-different.md#email) | 1 | Do, own task | Built and switched off on purpose; to be switched on later, see the open task in the Inventory report |
| [Goods that are added to a delivery reach its sales order](missing-and-different.md#addedgoods) | 1 | Do, part 3A, after the answer | The order line belongs to Sales (Casimir), asked in CLAIMS.md on 28 Dec |
| [A purchase line keeps its price when a rule adds to it](missing-and-different.md#linekeepsprice) | 1 | Do, part 3A, after the answer | The price workflow belongs to Purchase (hong (Travis)), asked in CLAIMS.md on 28 Dec |
| [The usual warehouse, for the company and for each person](missing-and-different.md#defaultwh) | 3 | Do, part 3B, after the answer | Decided by Li Wei on 28 Dec: every person has a Default Warehouse, a new order takes the one of its salesperson, without one the field stays empty and has to be filled. Asked of Casimir in CLAIMS.md (Orders belongs to Sales) |

### Importance 3: comfort (183 items)

| Topic | Items | Recommendation | What and why |
|---|---|---|---|
| [Map of the stops of a batch](missing-and-different.md#map) | 1 | Do, part 5 | HAP has a map view; the addresses need a position first |
| [A page to give many products their barcode](missing-and-different.md#productbarcodes) | 1 | Do, part 6 | Once at the start, for all products without a barcode. Today it is typed in the list of variants |
| [Scales and printers connected to the app](missing-and-different.md#iot) | 2 | Only find out, part 5 | Decided on 28 Dec: first find out whether a cloud service can be connected, then Li Wei decides. Odoo needs a device box beside the computer |
| [Papers go to the printer by themselves](missing-and-different.md#autoprint) | 1 | Only find out, part 5 | Decided on 28 Dec: first find out whether a cloud print service can be connected, then Li Wei decides. Today the files are kept on the transfer and printed by hand |
| [Own barcode patterns](missing-and-different.md#nomenclature) | 32 | Later, when a customer needs it | Odoo's default patterns and GS1 are built in. Needed only for a customer who prints patterns of its own, for example weight barcodes with another prefix |
| [Buttons from one form to a list](missing-and-different.md#statbuttons) | 23 | Later, when a customer needs it | The list is opened by itself and filtered |
| [Dashboards of Odoo (Warehouse Metrics, and the paid ones)](missing-and-different.md#dash) | 15 | Later, when a customer needs it | EMS has pages of its own. The most useful charts are a topic of their own, in part 3B |
| [A list of the packages of a transfer](missing-and-different.md#packlist) | 10 | Later, when a customer needs it | The packages stand on the lines |
| [Put In Pack when the goods go to different places](missing-and-different.md#packdest) | 9 | Later, when a customer needs it | EMS takes the first place and says so |
| [Waves from ticked lines](missing-and-different.md#wavelist) | 8 | Later, when a customer needs it | In EMS the batch is made first, then its lines are chosen |
| [Small fields](missing-and-different.md#smallfields) | 8 | Later, when a customer needs it | For example the unit of a capacity, the routes of the parent category |
| [Small prints](missing-and-different.md#smallprints) | 5 | Later, when a customer needs it | The same labels are printed from another place, or as a page instead of ZPL |
| [Card views and the calendar of all batches](missing-and-different.md#cardviews) | 4 | Later, when a customer needs it | Lists, boards and the calendar of the docks do the same |
| [Package type and routes of a packaging](missing-and-different.md#uompackage) | 3 | Later, when a customer needs it | The type of a package is chosen when it is packed |
| [Charts of batches](missing-and-different.md#batchcharts) | 2 | Later, when a customer needs it | Only useful with many batches a day |
| [Label sizes in the window, and a preview](missing-and-different.md#zplsizes) | 2 | Later, when a customer needs it | All sizes can be printed already, from Label Prints |
| [List of empty places](missing-and-different.md#emptyloc) | 2 | Later, when a customer needs it | A location does not know its quantity yet |
| [Favourite operation types](missing-and-different.md#favorites) | 2 | Later, when a customer needs it | Only useful with many operation types |
| [A production or loss place for one product](missing-and-different.md#productplaces) | 2 | Later, when a customer needs it | Rare: normally all products share one place |
| [A route chosen by the delivery method](missing-and-different.md#carrierroutes) | 2 | Later, when a customer needs it | Only where the goods of one courier leave another way than the rest |
| [A number series for each operation type](missing-and-different.md#numbering) | 1 | Later, when a customer needs it | The number of a transfer stays unique, it only has gaps within one type. A change would touch every module that makes transfers |
| [A window that adds whole packages from the stock](missing-and-different.md#addpackages) | 1 | Later, when a customer needs it | The scan screen does it |
| [Choose one stock line instead of place, lot, package and owner](missing-and-different.md#pickfrom) | 1 | Later, when a customer needs it | The same result with four fields instead of one |
| [Label with the barcode of a pack](missing-and-different.md#packlabel) | 1 | Later, when a customer needs it | Only for a company that puts its own barcode on its boxes |
| [QR code with all numbers of a package](missing-and-different.md#pack-qr) | 1 | Later, when a customer needs it | Only for a customer who reads a whole box with one code |
| [Reservation days before the date, operation by operation](missing-and-different.md#ownreserve) | 1 | Later, when a customer needs it | Only with Before scheduled date and with lines of one order that have different lead times: goods of the later line are held some days too early. A change would touch the reservation that every module uses |
| [Effective Date of a done transfer](missing-and-different.md#effectivedate) | 1 | Later, when a customer needs it | The quantities, lots, places and packages of a done transfer can be corrected since 28 Dec, its day cannot. The day stands on the transfer, its operations and lines, in the stock report and in the value, so all of them would have to follow |
| [Overview with a card and counts for each operation type](missing-and-different.md#overview) | 25 | Leave as it is | It is on the Operation Deck, built by hong (Travis) |
| [Free pivot tables and graphs](missing-and-different.md#pivots) | 5 | Leave as it is | Ready-made tables and charts; free ones on the Operation Deck |
| [The window in which the lines of a return are chosen](missing-and-different.md#returnlines) | 5 | Leave as it is | The return opens as a draft and is changed there; the same result with one window less |
| [Transfers and orders of a reference](missing-and-different.md#references) | 3 | Leave as it is | They are found through the operations |
| [A list of its own for dropships](missing-and-different.md#dropviews) | 2 | Leave as it is | On the Operation Deck, and by a filter |
| [Pack the lines that are ticked](missing-and-different.md#packlines) | 1 | Leave as it is | The lines are chosen with Picked |
| [A new deadline moves the deadlines of the whole chain](missing-and-different.md#deadlinechain) | 1 | Leave as it is | Proposal of 28 Dec, for Li Wei to confirm. The promised day should not move because a vendor is late; since 28 Dec the planning issue says it instead. Nobody can type a deadline in Odoo either |

### No need: leave as it is (146 items)

| Topic | Items | Recommendation | What and why |
|---|---|---|---|
| [Settings that switch a function on](missing-and-different.md#switches) | 33 | Leave as it is | In EMS these functions are always on: less to set up. What decides is the product, the warehouse or the operation type |
| [Dialogs](missing-and-different.md#cards) | 22 | Leave as it is | A card on the screen and a second button instead of a dialog: a workflow of HAP shows a card or opens a page, it has no window that asks and waits for the answer |
| [Small differences in the way it works](missing-and-different.md#smallways) | 19 | Leave as it is | The result is the same or can be seen at once. One of them would be good to have as in Odoo: Check Availability is done by itself when a demand changes |
| [Fields that Odoo shows only in developer mode](missing-and-different.md#devmode) | 17 | Leave as it is | Not for the user of Odoo either |
| [Couriers of other countries](missing-and-different.md#courier-abroad) | 13 | Leave as it is | USA, Belgium, France, India, Australia and others |
| [The same information in another place](missing-and-different.md#smallplaces) | 12 | Leave as it is | The information is there, in another place |
| [Another way instead of a refusal](missing-and-different.md#othermessage) | 6 | Leave as it is | In EMS the value follows by itself or cannot be typed, so there is mostly nothing to refuse |
| [EMS refuses more than Odoo](missing-and-different.md#stricter) | 6 | Leave as it is | On purpose |
| [Properties: extra fields added by a user](missing-and-different.md#properties) | 6 | Leave as it is | In HAP an administrator adds a field |
| [Said at Validate, not while typing](missing-and-different.md#atvalidate) | 4 | Leave as it is | The mistake is stopped, only one step later |
| [Fixed lists (removal strategies)](missing-and-different.md#fixedlists) | 3 | Leave as it is | Nobody edits them in Odoo either |
| [Decimal places](missing-and-different.md#decimals) | 2 | Leave as it is | Up to six are taken; Odoo follows the decimals set for units |
| [RFID readers](missing-and-different.md#rfid) | 2 | Leave as it is | A limit of the platform: the reader needs its driver in an app on the phone, and HAP cannot load one |
| [Two lines for the same product stay two lines](missing-and-different.md#mergelines) | 1 | Leave as it is | The quantities are the same |

## Decisions for the Module Owner

Li Wei decided on all six points on 28 December 2026.

1. **One app for each company.** This is a difference from Odoo, on purpose: Odoo keeps several companies in one database, **EMS does not support several companies in one app**. A customer with several companies gets one copy of the app for each of
   them, in the same organisation or in different ones. Inventory's records do not carry a company, nobody is limited to the records of one, and the workflows of all modules take the first record of *Companies*. What a customer gives up: goods
   that move from one company to another inside one system, one report over several companies, and people who switch between companies without changing the app. Casimir and hong (Travis) are asked in [`../CLAIMS.md`](../CLAIMS.md) whether they agree.
2. **The routes *Buy*, *Manufacture*, *Dropship* and *Replenish on Order (MTO)* are found by *System Route Key*,** a hidden field that *Routes* already has; no new field there. No workflow and no rule keeps the id of a record any more. The activity type
   *To-Do* gets a hidden key as well. (The decision of 27 Dec, "no key", was about the places of a warehouse; they are linked by record.)
3. **Everything that was found only now goes into part 3A.** The four fields on *Companies* and *Contacts* wait for Casimir's yes (request in [`../CLAIMS.md`](../CLAIMS.md)); the others do not wait for it.
4. **Part 3 has two halves:** 3A changes quantities, dates and documents; 3B adds screens, reports and prints.
5. **RM is changed in part 3B,** after *Companies* has a currency (Casimir). **Malaysian time stays** for now. Both are explained in [`new-company.md`](new-company.md#what-is-still-fixed).
6. **"Leave as it is" (188) and "later" (137) stay as proposed,** except: charts for the age of the stock, negative stock, the average delay and the fill rate go into part 3B; many serial numbers at once on one line go into part 4; for
   printing by itself and for a scale, part 5 first finds out whether there is a cloud service that can be connected, and nothing is built before Li Wei has seen the result; RFID is a [limit of the platform](#limits-of-the-platform).

## Limits of the platform

- **RFID readers** (P-067, P-068). A reader such as the Zebra RFD40 needs its driver in an app on the phone. HAP runs in the browser and in Nocoly's own app, and neither can load such a driver, so EMS cannot read tags. Barcodes, by a scanner that types
  like a keyboard or by the camera, work.

## How sure "same" is

| Evidence of the 846 items that are called "same" | Items |
|---|---|
| Seen on the screen by the Inventory session, 25 to 27 Dec (S-…) | 661 |
| Seen in the browser test of hong (Travis), 24 and 25 Dec (UF:…) | 82 |
| Tried through the API only, not on the screen (A-…) | 21 |
| A rule or a setting that hong (Travis) tried in the browser on 24 Dec (N…) | 15 |
| Read in the settings, or seen in the run history of a workflow (the reordering of every morning at 05:30) | 2 |
| **Not tested** ([list](not-tested.md)) | 65 |

A field, a button or a screen counts as tested when a test used it. A refusal, a filter or something that happens by itself counts as tested only when somebody made it happen.

"Same" means that the function is there and did the right thing in the tests that are named. It does not mean that every combination was tried. The acceptance test (part 8) is still to come: many people at once, large numbers of documents, imported
data, a real phone and an iPhone, the same numbers as Odoo, and a move of the app to another organisation.

## What was compared with what

- **The free part of Odoo:** the source of Odoo 19.0 in this repository (`addons/`, last change of `stock` on 3 Dec 2026). Modules: `stock`, `stock_account`, `stock_landed_costs`, `stock_picking_batch`, `stock_fleet`, `stock_delivery`, `delivery`,
  `delivery_stock_picking_batch`, `delivery_mondialrelay`, `stock_dropshipping`, `stock_sms`, `stock_maintenance`, `product_expiry`, `barcodes`, `barcodes_gs1_nomenclature`, `purchase_stock`, `sale_stock`, `purchase_requisition_stock`, and the
  dashboard *Warehouse Metrics* (`spreadsheet_dashboard_stock_account`). The items were taken from these files by a script; for what happens by itself the methods were read.
- **The paid part:** its source is not public, so 30 pages of Odoo's documentation for 19.0 were read on 27 and 28 Dec 2026 (Barcode, Quality, couriers, printers and scales). The links stand in [`p-paid-parts.md`](p-paid-parts.md). That Barcode, Quality
  and Shop Floor are paid stands on [Odoo's own comparison](https://odoo.com/blog/business-hacks-1/odoo-community-vs-odoo-enterprise-which-one-should-you-choose-for-your-business-2406) (27 Aug 2026).
- **EMS:** worksheets, fields, views, buttons, rules, prints, pages and charts as read on 27 Dec 2026, 23:19; the steps of all workflows as read on 27 Dec, 15:28, and the 30 workflows that were changed after it again on 28 Dec, 00:08.
- **Not compared:** what Manufacturing, Repair, the Point of Sale and the web shop add to Inventory (other modules); the general functions of the paid edition that have nothing to do with Inventory alone (Studio, Spreadsheet, Documents, Sign, the
  phone app, the production schedule); help texts; Odoo's demo data; technical models that no user sees.

## Keeping it up to date

The pages are made by a script, so never edit them. When something is repaired, change its line in [`source/items.jsonl`](source/items.jsonl): `result` to `S`, the new place in `ems`, the new test in `evidence`, `note` and `topic` empty. A new
test gets a line at the end of [`source/tests.jsonl`](source/tests.jsonl). Then run both, from the root of this repository:

```
python3 nocoly/inventory-vs-odoo19/source/build.py
python3 nocoly/inventory-vs-odoo19/source/build.py check
```

The first writes the pages and counts, the second checks links, tables and counts. The number of an item never changes, so it can be named in a commit, a request or a chat (for example C-285). Whose sheet it is decides who builds it
([`../MODULES.md`](../MODULES.md)).
