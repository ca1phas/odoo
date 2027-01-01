# Inventory: state and changes, 15–31 Dec 2026

**Module Owner, Inventory.** Written for the builders of the other modules: what changed in Inventory since
`STATE-2026-11-24.md`, what was removed, and what touches your module. Names only, no ids (`PARALLEL-BUILD.md`);
the Inventory owner keeps the full change list with ids and the test records.

**Compared with Odoo 19, item by item:** [`inventory-vs-odoo19/`](inventory-vs-odoo19/README.md) (28 Dec 2026). It starts from every menu, setting, field, button, print, message and automatic action of Odoo and says for each: same, different,
missing or in another module, which test shows it, and what is done about it in which part. Where it differs from *Kept different on purpose* and *Not built* below, it counts.

The newest work comes first: *25 Dec 2026* below, then *22 Dec 2026*; everything after it is the state of 15–21 Dec. Where
an older section says something else, the newer one counts.

## 25 Dec 2026: complete run, and what was built since 22 Dec

Every function of the module was run again, on test transfers in Kuantan, Shah Alam and five test warehouses (archived
again), with the buttons, at computer and phone size in the browser, and with the scan screen. 718 different checks are
recorded. For 54 of them the last record was not a pass; each was looked at again on 25 Dec: it had passed later under
another name, or the expectation was wrong, or it was run again and passed. The main processes were run once more after
the clean-up of 25 Dec. The differences from Odoo 19 that remain are under *Kept different on purpose* and *Not built*.

**This run did not find everything.** Much of it went through the API. The user-flow test of 24–25 Dec
(`USER-FLOW-TEST-2026-12.md`, on the branch of hong (Travis)) went through whole jobs in the browser and lists 23 bugs and
11 missing features in Inventory. That list is the one to use for what is still open; its column *State* says what
happened to each. hong (Travis) repairs its findings, also those in Inventory's workflows. Nine that nobody had touched
were taken by Inventory on 25 Dec at 13:49 and were all seen working in the browser between 14:11 and 14:50.

### Afternoon of 25 Dec: the nine findings, repaired and seen in the browser

- **Allocation** gives incoming goods to urgent transfers first (*Priority*), then by date. One delivery can take its goods
  from several receipts of a batch; *Allocation* on the batch says how many come from which receipt.
- **A batch** says at the end whether all its transfers are done, or done and cancelled.
- **Replenish on Order (MTO)** without a vendor price: the order's *Delivery Message* names the product and what to add.
- **Moves History** (view of Stock Move Lines) shows a *Reason*: the one typed for a relocation, a count or a scrap number.
- **Lots:** the same number may be used for another product; the same number for the same product is refused.
- **Inventory at Date** and **Forecast** say when their figures were last made.
- **Products and Product Variants** have a tab *Stock*: stock by location, incoming and outgoing, moves history, reordering
  rules.
- **Scrap** on a transfer proposes the place of the detailed line (the shelf the goods were put on, or are reserved at),
  not the place on the head of the transfer.
- **Archived records in drop-downs** (found on the way): *Relocate To* on Stock, *Vehicle* on Batch Transfers, *Warehouse* on
  the scan screen, *Delivery Method* on Delivery Price Rules and the routes of a warehouse offered archived records. They
  no longer do.

### Later on 25 Dec

- **An operation without a demand and without a quantity** is left out by *Validate* and becomes *Cancelled*, as in Odoo.
  Before, one with a detailed line of 0 stopped the validation. This also repairs MRP-B15 of the user-flow test (a draft
  return with a line of 0). When no operation has a quantity, *Validate* says so.
- **Expired lots:** the two messages of *Validate* no longer tell the user to remove a line, because *Delete* is off since
  24 Dec. They say: set the Quantity of the line to 0, or tick *Accept Expired Lots*.
- **Landed Costs** (built by the App Owner on 23 Dec, not part of the run above) was tested, nothing in it was changed. 21
  checks, all right: refusals, the five split methods over FIFO, average, standard and perpetual goods, costs that come
  after the goods have left, negative costs, *Validate* pressed twice, *Cancel*, shares changed by hand, a vendor bill in
  ringgit and in Singapore dollar, and manufacturing orders.

### Found by our own browser test and repaired (25 Dec, afternoon)

- **Returns of received goods** reserve only the lots, serial numbers and owners the original transfer brought, at most
  the quantity of each. Before, an older lot in the same place could be sent back to the vendor.
- **Status after a person lowers the reserved quantity:** with *When all products are ready* the transfer goes back to
  *Waiting* when one operation is not complete; with *As soon as possible* when nothing is reserved any more. Raising the
  quantity makes it *Ready* again.
- **Returns** copy *Priority* and *Shipping Policy* of the transfer. A transfer made by a workflow without them gets
  *Normal* and *As soon as possible*, the values the form gives.
- **Relocate** takes goods out of their package when anything else of that package stays, in the same place or
  another. (Since 27 Dec a package cannot stand in two places any more, see below.)
- **Counts:** a *Scheduled Count Date* typed on a new stock line is kept. *Apply* asks first when a product tracked by
  lots is counted without a lot; *Apply All* has the same check (seen on 27 Dec). A line added for a
  product and place that already has one joins it, and a message on the screen says so.
- **Return for Exchange:** the message says that both transfers are being confirmed.
- **Request a Count** (17:13; seen by hong (Travis), BAL/04181): on a product with more than 100 lots at one place the workflow stopped (20006, too many source records). The set of records and the write behind it are now one step *update records by condition*, which has no such limit. Tried from the form and from the list with 175 lots at KUA/Stock: date and person go onto all of them, and off again.
- **Goods that go on by themselves (push rules)** (17:55): a push rule of any route was used, also one of a route made for
  one product or package type, and of an archived route. In a warehouse with three receiving steps the goods went from Input
  straight to a bin instead of Quality Control. Now, as in Odoo, a rule counts only when its route is on the move, on the
  package type, on the product or its category, or on the warehouse of the transfer, and the route is active. **A push rule
  you add must sit on a route that the warehouse, product or package type really has.** All 12 push rules in use were checked:
  each is on a route of its warehouse.
- **A batch shows the package of each line** (18:26): *Detailed Operations* on a batch or wave now has the column *Destination
  Package*, as in Odoo. Before, one had to open each transfer to see which goods are in which package.
- **The notice after *Order*, *Order To Max* and *Automate*** (18:36): a manufacturing order that was made for a rule was listed
  under *Not ordered*. It now stands under *A manufacturing order was made (Last Manufacturing Order)*.
- **A new reordering rule with no route** (18:59): the rule got its route (*Buy*, *Manufacture*) a second after it was saved, but
  its result still said "No rule has been found to replenish". The workflow that gives the route now works the numbers out once
  more: *To Order*, *Forecast* and the result are right without *Refresh Replenishment*.
- **Goods a customer returned, warehouse with two or three steps in** (19:27): since the change of 17:55 the return got no next
  transfer. The operation of a return has no operation type of its own; its transfer has one. "Inventory Sub - push one done move"
  now reads it from the transfer. Seen on the screen with three steps: Input, *Quality Control*, *Storage*.
- **A location renamed on its form** (19:35): the places below it kept the old *Full Location Path*, because the form writes the new
  path in the same save and the workflow then finds nothing changed. New workflow "Inventory - Places below a location renamed on
  its form take the new path"; it also gives the stock rules into that place the new path.
- **Labels of lots** (20:36): the dialog asked for *Quantity to Print* and *Copies*, which had no effect for lots. Both are hidden
  there; the format says whether there is one label per lot or one per unit, as in Odoo.
- **Operations assigned to a receipt** (20:49, 21:01): when the goods land in a place the operation cannot take from (a dock beside
  the stock), it waited for ever. It is now served from the stock again. *Assign All* lists what waits by itself first.
- **Validate straight from the draft** (21:20 to 21:36): the goods were taken from the source location itself, also when they lay on
  a shelf below it, which made that place negative; a product with lots was refused. Now the workflow looks for the shelf, lot,
  package and owner first, as *Mark as To Do* does. Transfers of the Point of Sale are left as they were.
- **Product Availability and expired goods** (21:51): lots past their removal date no longer count. *Free To Use* on a stock line
  and *Forecasted* on a product still count them (Odoo does not).
- **Packages inside packages, by hand** (22:04 to 22:21): the outer package, and the one that holds it, take the place of what lies
  inside. A package that is emptied, also by *Unpack*, has no place any more. A package cannot be put into one that lies inside
  it, and the list of *Container* offers only packages at the same place or without one. New workflow "Inventory - a Container
  chosen on a package: both packages follow".
- **Generate Serials / Lots** (22:35 to 22:52): pressed a second time it added the same lots once more. It now takes the place of the
  lines that are there, for *Lots to Import* too; the new tick *Keep Current Lines* adds to them. The window opens empty with the
  demand proposed, a refusal is a card on the screen, and the button stands only on receipts, dropships and goods made. It
  also says when the operation type does not create new lots.
- **Status of a detailed line** (23:03): the workflows know three states of a line. The first was called *Waiting*, also on a Ready
  transfer; it is now *To Do*. The finer status (Waiting, Partially Available, Ready) stands on the operation. The option's key is
  the same (`60927576-...`).
- **Weight and Volume of a transfer** (23:03) leave out cancelled operations, as in Odoo.
- **Names of storage categories and package types** (23:04) can be used once only: the rule "one capacity per product or package
  type" works with the names. In Odoo two may have the same name.
- **Reserved in Package** (23:09) is now the sum of the package's contents table. Before, it changed only when goods moved.
- **Journal entry of a count** (26 Dec, 00:43): its label and its reference showed an internal key (`COUNT:...`). *Apply* and *Apply All* now
  write "Physical Inventory Count" into *Inventory Reference*, which the entry takes; the key stays in *Posting Key*. Entries made before keep the
  old text.
- **New stock rule** (26 Dec, 00:57): choosing the *Operation Type* fills *Source Location* and *Destination Location* with the places of that
  type, as in Odoo. Before they stayed empty. Both can still be changed.
- **Decimals of shipping numbers** (26 Dec, 01:07): *Maximum Value* of a delivery price rule, *Margin on Rate*, *Max Weight* and *Max Volume* of a
  delivery method were kept as whole numbers, so a rule for a volume above 0.05 was saved as above 0. They keep decimals now; seen in the
  browser with 0.05 and 0.01, and the shipping price was right in five cases, one for each of five rules (weight, volume, both, price, quantity).

### 26 Dec: routes, packages, reports

Found by the test on the screen between 01:40 and 10:00, repaired and seen on the screen. Everything is in Inventory's own workflows and worksheets,
except what is handed over in `CLAIMS.md`.

- **A delivery method that does not fit the order** (01:54): *Add Shipping* refused it without a word on the screen. A card now gives the reason:
  weight, volume, country, state or ZIP code, tags, or no price rule.
- **A route chosen on a sales order line** (02:13 to 02:23) worked only for *Replenish on Order (MTO)* and *Dropship*. Every route is followed now: the
  goods leave from where its last rule says, with the lead time of that rule, and what the rule needs is moved, bought or made for this order. Later
  changes of the line reach it. *Propagate Carrier* and *Cancel Next Move* of such a rule work: with the tick, the transfer before takes the order's
  delivery method, and the waiting operation is cancelled when that transfer is cancelled; without it, the operation is served from the stock.
- **A route set on a product or on its category** (10:06) could be chosen on the form, but a sales order did not follow it. It does now: among the
  routes of the product and its category the rule with the lowest sequence is taken before the normal delivery of the warehouse; a route on the order
  line goes first. Tried with a new order, a raised quantity and a cancelled order. A reordering rule without a route no longer takes a route of the
  product whose rule into that place is archived or only pushes.
- **A cancelled sales order** (03:46) left open what its rules had ordered. The transfers made for it are cancelled now, and each RFQ, purchase order
  and manufacturing order made for it gets a to-do that asks whether it is still needed.
- **A route made of several pull rules** (04:23), for example Reserve to Stock to Customers: only the last rule was used. Every step is made now, with
  its own date.
- **The next transfer of a route** (04:29) had no *Priority*. It is Normal now, or Urgent when the transfer before it was urgent.
- **A manufacturing order that a rule makes for a delivery** (05:19) started today. It is planned for the day the goods are needed.
- **Archive and Unarchive of a route** (05:25) stopped on a route with more than 100 rules. Any number works.
- **Automatic Move of a push rule** (06:04, 06:11): *Automatic No Step Added* made a second transfer like *Manual Operation*. Now the operation itself goes
  on to the place of the rule. Rules with the action *Pull & Push* push too.
- **Push Applicability** (06:33) understood technical names only, and a text it could not read switched the rule off without a word. It takes the names
  on the screen now (Product, Internal Reference, Category, Quantity, Source Location, Destination Location, Operation Type, Source Document) and
  brackets, and a card says when a text cannot be read.
- **Put In Pack asks for the package type** (07:30 to 07:39) when *Set Package Type* is ticked on the operation type. Before, the tick only showed two
  fields on the transfer. A second button with the same name opens the window and then runs the same workflow as the first one.
- **Places and packages offered on a transfer** (07:58): *From* and *To* of a detailed line list only places below the transfer's own source and
  destination, *Package* only packages at or below the destination, or without a place. Goods put into a package that stands on a shelf go to that shelf.
- **Put In Pack when everything is packed already** (08:22) puts the packages into one outer package, of the type that was chosen, and the outer
  package decides the shelf.
- **Description of a delivery method** (08:48) is printed on quotations and orders ("Shipping Description: ..."), as in Odoo. Before it was only stored.
- **Package History** (09:06) listed a technical key and two places. It shows date, operation, both places and containers, goods, lot, quantity, unit,
  owner and package type now, and a record's title is the name of the package.
- **Inventory at Date and Forecast** (09:10) can be narrowed to products and warehouses.
- **Physical Inventory and Counts Due** (09:24) listed every place where a product had ever been: 1,969 lines, 640 of them with something to count. A line
  is listed now while it has stock, a reservation, a counted quantity or a person. Odoo deletes the empty ones when the list is opened. The number
  *Stock Balance Lines* on the dashboard leaves them out too.
- **Documents printed on validation** (11:21 to 11:48) follow their ticks for every transfer now, returns included: *Delivery Slip*, *Return Slip*, and
  *Reception Report* with its labels for everything that is not a delivery. With several ticks some files were missing on the transfer; the prints run one
  after the other now. The return slip names the address of the warehouse, the reception report lists the transfers that wait for the goods, and
  *Auto Print Packages* can be ticked for deliveries.
- **Prints of a transfer and of a batch** (11:53, 12:20) leave out lines without a quantity. *Picking Operations* prints the contact's picking
  instructions. Dates have the form of the app.
- **The address of a warehouse** (11:27, 16:49, 17:17) reaches its resupply rules and the transfers between warehouses: a shipment to a warehouse names that
  warehouse as its contact, the receipt names the warehouse that supplies it, or the contact of its company when it has no *Address*. Four rules without
  a *Partner Address* were filled, two of them of UAT Branch Warehouse. A receipt that was made before keeps the contact it has.
- **The day a transfer reserves its goods** (12:12) follows a new *Priority*, and a new *Reservation Method* or number of days of its operation type. Before,
  only transfers made afterwards followed.
- **Archive and Unarchive of a location and of a warehouse** (12:29) stopped above 100 places, rules or types; they take up to 1,000 of each now. A
  card says why something is not archived (12:49).
- **Replenishment Location** (12:47 to 13:15) had no effect. Goods that are missing at such a place, and that no reordering rule covers, stand in
  *Replenishment* as a line with the tick *Suggested* now, and leave it when nothing is missing any more. A *Min*, *Max* or *Trigger* of its own makes the
  line a normal rule. A place below or above another such place cannot get the tick. Open test orders have such lines too (about 20 on 26 Dec).
- **Weight and size of a package** (13:45): the *Weight*, *Max Weight* and size of a package type had no effect. A package weighs its goods, the packages
  in it and its own box now; packing more than the *Max Weight* shows a card, as a warning. The package label prints weight and size.
- **Dates on the label of a lot** (13:55): best before and expiration date stand on the 4 x 12 and the ZPL label, and in the GS1 code (15 and 17).
- **Labels in the print preview** (15:36 to 16:22): the Dymo label and the package label showed one letter per line, with barcode and price cut off. They
  can be read now. A Dymo label carries the price, as in Odoo, from a transfer, a batch and chosen products. The ZPL size *Jewelry* prints the name
  beside the barcode instead of on it.
- **Reasons shown by a sub-process** (15:09): why a location or a warehouse is not archived, and that a package is too heavy, came from a card inside a
  sub-process, which the help page does not allow. The sub-process writes the message into the hidden worksheet *Screen Messages* now, and a workflow of
  its own shows it. With several tabs of the app open, a card may come up in another tab than the one with the button.
- **Company** (16:43): a warehouse must have one (it could be emptied, and the address with it), and an operation type takes the company of its warehouse.
- **Expired lots** (17:14): the daily run marked one lot a day; it marks all of them now, so the view *Expired* is complete (11 lots on 26 Dec).
- **A second reordering rule for the same product and place** (17:44) is refused by the form with the reason. Before, it was saved, archived a few seconds
  later and only the message inbox said so. The workflow that archives it stays, for rules that do not come from the form.
- **Unpack** (18:01): the step that empties the package's own numbers ran every time, because a *Has data / No data* branch stood after a *Get Multiple
  Data* step. The branch looks at a counted number now. Seen with a package that was emptied; no way was found on the screen to make one that keeps
  something.

Tried in the same hours and right: *Real cost* and *Estimated cost* of a delivery method, free shipping, tracking link, *Bill of Materials* on a
reordering rule, storage capacities by product, package type and weight, *Last Used* and *Closest Location*, returns in a warehouse with three steps,
receipts with *Assign Owner*, automatic batches and waves in all their groupings, *Reservation Method*, *Create Backorder* (Ask, Always, Never), return
reasons, *Return for Exchange*, *Accept Expired Lots*, *Manufacture to Resupply*, a route applied to a warehouse, and the refused archive of an
operation type or a warehouse that is still in use.

### Night of 26 to 27 Dec: scan settings, camera, phone, role *Inventory User*

The last part of the test on the screen, 26 Dec 21:30 to 27 Dec 03:48. Everything repaired here is in Inventory's own workflows, views and scan screen.

**Found and repaired**

- **A backorder of a receipt or a return with lots** (23:38) had lines with quantity 0 and stayed *Waiting*. Its lines carry the open quantity and the
  lot now, and what the lines do not cover gets a line of its own. A delivery from our own stock works as before. Seen: a return, a backorder of that
  backorder, a vendor receipt and a delivery.
- **A package is in one place only** (27 Dec, 01:10). When a part of a package was delivered or returned, the other part kept the same package number in
  another place, so the package stood in two places. *Validate* answers now, as Odoo does with an error:
  - Only a part of a package goes: the package stays with the rest and the goods go without a package. A card says so and asks to press *Validate* again.
  - The *Destination Package* still holds goods at another place, or would go to two places in one transfer: refused, and a card says why.
  - A whole package, also one with several products, goes as before, without a question.
  - Eleven situations seen. On 27 Dec, 01:45, none of the 45 packages with goods stood in two places.
- **A *Container* chosen for a package that has no goods of its own** (23:45) stopped the workflow. Both packages show the right place now.
- **A pallet with a full and an empty box** (23:51) lost its place, and *Refresh Contents* did not bring it back. It does now.
- **Packages after a count** (27 Dec, 03:01 to 03:35). *Apply All* left a package with its old contents and place: a package counted to 0 still said "6 units at …".
  *Apply* put it right only after five minutes. Both put it right at once now. Seen: a line in a package and a loose line in the same *Apply All*, a package
  counted to 0 (empty, without a place), and both buttons on a line without a package. Packages counted or changed before kept their old words:
  *Refresh Contents* was pressed on 49 of them. PACK/00122 belongs to another module's test and still says 6 for 3 units; the button puts it right. The same holds for PACK/00185 in the test
  warehouse XVQ, which kept its place after a failed run of 26 Dec, 23:05.
- ***Refresh Contents* on an empty box inside another box** (27 Dec, 03:46) left the outer box at its old place; the other buttons did it right. The outer box follows now, after
  about three seconds (seen on PACK/00022 in PACK/00023); a package with goods stays as it was.
- **Scan screen** (26 Dec, 21:52 to 23:02, and 27 Dec, 02:08 to 02:37; source: `screens/barcode.scan-screen.jsx`):
  - *Put in Pack* failed on operation types with *Set Package Type*. This was our own mistake: on 26 Dec at 10:29 the button was split in two, and the
    scan screen still pressed the old one. It presses the right one now and asks "Which package type?" when none was scanned.
  - *Move Entire Packages* took a package as a whole although the transfer needs only a part of it.
  - Camera: a barcode kept in view was counted again and again on a slow device. It counts again only after it was out of view.
  - Phone: *Validate* and *Close* lay under the two arrows that HAP draws at the lower right. They stand clear of them now. In the list of an operation type
    the state no longer lies over the date.
  - After a refused camera permission the window says how to allow it again. Refusals that the platform gives in Chinese are shown in English (not
    seen in use yet).
  - A number counted too high and taken back no longer leaves the plan too high.
  - A product, lot or package scanned to see its stock: a package did not say which products are in it, and on a phone the answer stood below the tiles, out of
    sight. The message line answers now, also in the camera window (for example "2 × … at KUA/Stock", or "50 here, 47 in other warehouses"). The card stands on
    top, on the start screen and in the lists. For a product or a lot it has one line with the total for each place of the station's warehouse and one line
    for all other warehouses; packages, lots, owners and what is reserved open with a tap on a line.
- **Lists on a phone** (27 Dec, 00:29 and 01:56): on the page *Forecast* the open moves showed only an internal key, and 13 more lists had no or too few
  fields on their cards (*On Hand history*, *Valuation*, *Expired*, *Delivery Methods*, *Delivery Price Rules*, *Reordering Rules*, *Routes*, *Package
  History* …). The cards show product, quantity, date, place and transfer now, two fields a row. The columns on a computer are the same as before.

**Tried and right**

- **The settings of *Barcode App***, each on and off: *Barcode* of the type, *Move Entire Packages*, *Show Reserved Lots/Serial Numbers*, *Require Product Scan*
  (also in a batch), *Allow Extra Products*, *Group Batch Lines*, *Allow Full Picking Validation*, *Require All Products to Be Packed*, *Lot/Serial Number*
  (mandatory, optional), *Put in Pack* (after each, after group, no), *Require Destination for All Products*.
- **The camera, in the Android emulator** (Android 15, Chrome 124, a virtual room with printed barcodes): permission refused and allowed;
  products, lots, a serial number, packages, transfers, a package type, an operation type and a location; an unknown barcode, a location that does not
  belong; the same barcode twice; a photo. Both readers were tried: the one of the browser, and our own, which works where the browser has none (Safari on an
  iPhone). The same transfer open on a phone and a computer and validated on one of them: the goods move once.
- **With a real Android phone, in the HAP app** (27 Dec, 02:34, by the module's owner): a product and a package scanned on the start screen, both answers right.
- **Phone layout, in the same emulator:** lists, both dashboards, *Inventory at Date*, *Forecast*, the scan station with count and batch, a new transfer from
  the form to *Validate*, a signature drawn with the finger. Nothing has to be scrolled sideways.
- **The role *Inventory User*** (with *Select Role*): new transfer, *Mark as To Do*, *Put In Pack* with its window, *Validate*, *Create Return*, *Return All*, the scan
  station, a count, a scrap order, *Replenish*. It sees warehouses, locations, operation types and reordering rules without *New* and without *Archive*. No
  role was changed.
- ***Apply All*** with a counted line of a product with lots that has no lot: the other lines are applied, this one stays with its count, and a card says why.
- ***Archive* of a warehouse with everything in it** (27 Dec, 03:24): three steps in, three steps out, resupply from another warehouse, six places below *Stock*. Its 8
  operation types, 12 locations and 3 routes with their rules went off. *Buy*, *Manufacture* and *Replenish on Order (MTO)* stay on for the other warehouses. The
  rule that takes the goods out of the supplying warehouse stays on; its route is off, so nothing uses it. (Corrected on 28 Dec: Odoo archives this rule together with the route, `addons/stock/models/stock_location.py`, `write`. To be changed.)

### Test data put back (27 Dec, 02:45 to 03:36)

- **Cancelled with the app's own buttons:** 8 sales orders, 3 RFQs, 5 manufacturing orders, 32 transfers with their batches, and one vendor bill. Six to-dos that
  cancelled test orders had made are done.
- **Stock:** 69 lines of our test products are counted back to what they were before the test.
- **Archived:** *TEST Warehouse 1223 B* with everything in it, two operation types, two routes, two locations in Kuantan, nine putaway rules, six reordering rules, three
  bills of materials, two products, a contact and a courier. Settings and texts changed for the test are back.
- **Nothing was deleted.** What stays: the cancelled and the finished documents, lots, packages, the landed costs LC/2026/0036 to 0042 with their journal entries, and seven
  products named TEST for the next test (stock 0, one of them 3 in Shah Alam as before).
- **Checked afterwards:** no failed or stopped run in the whole app from 26 Dec 23:47 to 27 Dec 03:49. Earlier that evening the workflow for a package's container failed twice (23:01 and
  23:05, an empty package inside another one; repaired the same evening); the others were in workflows of Manufacturing, Project, Sales and Products while they were tested. The forecast is right for all 400 products checked; the on-hand number of a
  product agrees with its stock lines (kits are calculated from their parts, one number is rounded); the stock report agrees with the stock for all products of this
  test. Three products that are not tracked in stock (TEST SH Goods, UAT Meeting Chair, TEST IL Glue) still have old rows in the report, written before 24 Dec.

### 27 Dec, 11:30 to 14:45: the small points of the screen test

The screen test left 26 small points that were written down but not looked into. All 26 are settled: 16 were right, 7 were faults of ours and are repaired, 3 are for
others or wait for an answer. Three more faults of ours came up on the way and are repaired too. Every repair was seen on the screen.

**Repaired**

- **Only a part of an assigned receipt arrives** (13:04). The goods of a receipt were assigned to a delivery, a part came and the rest went to a backorder: the assignment
  was gone, and the goods of the backorder went to whoever was first. The rest waits for the backorder now, as in Odoo. When several deliveries share a receipt, what came goes to
  the urgent ones first, then by date, and an operation that gets only a part is split. Eight cases seen on the screen, one of them with a backorder of a backorder; in
  four more the goods of the backorder were followed to their delivery.
- ***No Backorder* on an assigned receipt** (14:31). The part that will not come is let go: it is served from the stock again and stands in the *Allocation* of the next receipt.
  Before, it was missing there; goods that arrived reached it all the same.
- ***Assign All* when nothing waits** (11:52) did nothing and said nothing. A card says so now, on a receipt and on a batch.
- **Push rules of a place above** (12:05). Goods received at a place below the *Source Location* of the rule (a dock inside *Input*) got no next transfer. The rule is found from up to three
  places above now.
- **Weight of a package** (12:16 and 13:56). A new weight of a product did not reach the packages it lies in, and a box or pallet kept the weight of a package that was taken off it. Both follow now.
- **Page *Forecast*** (13:40 to 14:05). 18 rows belonged to operations that had been deleted since 24 Dec and were still counted, and 13 rows named another warehouse than their place. Both causes
  are repaired and the rows are right: on 27 Dec at 14:07 all 8,498 rows of the stock report were compared with their operations, none was wrong.
- **What lists show**: *Forecast* and *Inventory at Date* name the product on every row, no longer once in a merged cell; an internal key is out of their two lists; the list *Putaway Rule* of a location and
  the phone cards of Putaway Rules show *Product Category*, *Package Types*, *Store to*, *Sublocation Strategy* and *Having Category*.

**Looked at and right**

- As in Odoo: *Product Availability* counts the whole warehouse, so it can say "Available" while the shelf itself is empty; an order says "Nothing to Deliver" after everything came back.
- Seen on the screen: *Allocation* pressed twice; a delivery of 6 that takes 3 from each of two receipts; the labels of a batch; *New Transfer* on the
  dashboard; *Generate Serials / Lots* for lots, with a typed quantity of 0 and with a serial number of 2 (both refused with the line's number); the return of a lot; a return keeps *Priority* and *Shipping Policy*; a second
  reordering rule for the same product and place is refused in a new form too; the *Address* of a warehouse on its resupply rules.
- A receipt in three steps that is assigned to a delivery: the assignment goes with the goods through the check and the storage transfer, then the delivery is ready. It was pressed through the API at
  first; on 27 Dec, 15:41 to 15:51, every step was pressed on the screen, with the same result.
- Read only: no two locations share a path; old detailed lines of cancelled receipts reserve nothing; the new way of showing dates changed nothing in Inventory.

**For others:** the *Source* of an RFQ and a variant without a name (both in `CLAIMS.md`). Four warehouses in use have no *Address* (Kuala Lumpur, Kuching, Kuantan, Shah Alam), so the resupply rules
between them carry none; the address has to come from the company. What depends on it is in the next section.

**Lists without a sort that a code step reads.** A code step reads every column of a list on its own. Without a sort rule the list stands last modified first, so when a record of it is
changed at that moment, two columns come in different orders and values land on the wrong record. This fits the 13 forecast rows. Tried in a test app: 9 of 40 runs were wrong without a sort, none of 40
with one. The remedy is a sort rule by creation time and Record ID in the list step. All such lists in Inventory's own workflows have it since 27 Dec, 15:37 (next section). Read in all 1,372 workflows, these
also hand two or more columns of an unsorted list to a code step; none of them is known to have gone wrong:

- Last changed by others: *Inventory - A cancelled purchase order cancels its open receipts*, *Inventory - Relocate*, *Inventory - Revert Inventory Adjustment*, *POS - Create Invoices*, *Sales - A combo brings its products*,
  *Inventory Sub - Recompute sales line delivered*, *Purchase - A bill that names purchase orders is matched with them*.

**Limits:** a push rule with *Automatic No Step Added* that stands on a place above makes a normal next transfer. A new product weight reaches up to 1,000 packages of a variant.

**Test data:** all test transfers of the day are done or cancelled, the stock is back (our test products are at 0, one at 3 in Shah Alam as before), the three test warehouses are archived again, two product weights are back. Nothing was
deleted. One new workflow that was not needed is switched off and named *ZZ obsolete - empty (draft of 27 Dec)*. In the whole app one run failed from 03:45 to 14:47, in Invoicing (*Invoice Lines: keep the line's
tax ids*, 12:19:09, its invoice line no longer existed); none in Inventory.

### 27 Dec, 15:40 to 16:50: a fixed order in 13 lists, and what happens when a standard place is renamed

**A fixed order in 13 lists.** Nine of our workflows handed an unsorted list to a code step. Their 13 lists are sorted by creation time and then by Record ID now; nothing else was changed. All nine were run on the screen
afterwards: *Generate Serials / Lots*; *Add to Batch*; *Put In Pack* on a batch; *Archive* of a warehouse (refused with open transfers, refused while an operation type of another warehouse works inside it, and done); putaway of a
receipt with several lines on shelves with a limit; a *Replenishment Location* inside another one; goods missing at a replenishment location; a cancelled receipt that two deliveries wait for; an order line with a route of its own.
Lines made in the same second are placed in the order of their Record ID, so they may take the shelves in another order than they were typed; the limits hold.

**What happened when a standard place was renamed** (tried on the screen in a test warehouse, 16:21 to 16:32). Some workflows looked for the place by its name below the warehouse. After *Stock* was renamed, the next change of steps
left the supplying rule without a destination, a new operation type *Repairs* got no source, and the form of a reordering rule did not fill *Location*. After *Input* was renamed, a second *Input* was made. **Solved the same evening:** see *27 Dec, 18:45 to 20:40* below.

**Two small differences from Odoo, found on the way, not changed yet** (they will be made as in Odoo in a later part, see *Written down for the next parts*)

- *Dates of the operations.* When the operations of one transfer have different dates (lead times of the routes), the date of the transfer is written over the earlier ones a few seconds later. Odoo keeps the date of each operation.
- *Archive* of a warehouse leaves one rule active: the one with which another warehouse supplies it. Its route is archived and no workflow picks the rule up; it only shows in the list *Stock Rules*. Odoo archives it with the route.

**What a customer sets up, in this order**

1. The company: name, logo, address. They stand on every printed document.
2. The warehouses: name, short name, address, steps in and out, who supplies it. About 25 seconds later the places, operation types, routes, rules and barcodes are there.
3. Shelves, storage categories and putaway rules.
4. Products: unit, barcode, tracking, weight, category, vendors.
5. Vendors, customers, delivery methods and their prices.
6. Reordering rules.
7. The opening stock, typed as a count.
8. Users and roles.

**What is fixed.** All 211 worksheets (default values), 800 business rules, 338 buttons, 1,322 workflows and 36 Word templates were read for it on 27 Dec. No warehouse, company, customer, product or person is fixed in Inventory. Fixed are:

- *Time:* 23 Inventory workflows reckon in Malaysian time (UTC+8).
- *Currency:* label prices and the texts of landed costs and shipping costs say RM.
- *Standard records* that workflows name by their id, so they must not be deleted (they may be renamed): the place *Inventory adjustment*, where count differences go, *Production* as the destination of repairs, the routes *Buy* and
  *Manufacture*, the activity type *To-Do*.
- *Names* that workflows look for, so these records must not be renamed: the route *Replenish on Order (MTO)*, the two transit places, and the operation types *Pick* and *Pack* of a warehouse that supplies another one.
- **Completed on 28 Dec:** a second search, also for names that are built from other fields, found more: a warehouse's own routes ("name of the warehouse: …"), resupply routes (": Supply Product from "), the word "dropship" in the name of a route, the
  unit to buy in. Until part 3 is done, please do not rename these routes either. All places, with what happens and what is proposed: [`inventory-vs-odoo19/found-by-name.md`](inventory-vs-odoo19/found-by-name.md). What a new company sets up and
  everything that is fixed: [`inventory-vs-odoo19/new-company.md`](inventory-vs-odoo19/new-company.md).

**Where the *Address* of a warehouse is used:** on the *Return Slip*, and as the contact of transfers between warehouses (through the resupply rules). It changes nothing about quantities, reservation, routes or reordering. When it is
empty, the return slip prints the company's address, a shipment to that warehouse has no contact, and a receipt from it names the company. A new warehouse gets the company's address by itself; the four without one are old demo records.
Odoo also prints it on purchase orders (*Shipping address*) and on the delivery slip of a receipt; EMS does not. The purchase order is asked for in `CLAIMS.md`.

**Test data:** the test warehouses, the route, the operation type and the putaway rules are archived again, the open transfers, the order and its RFQ are cancelled, no goods are left. Nothing was deleted. No workflow failed from 16:30 to 16:46.
From 14:47 to 16:30 two runs did, both of *Inventory Sub - stock report: what is new and what changed*, which hong (Travis) repaired at 15:46.

### 27 Dec, 18:45 to 20:40: a warehouse is linked to its standard places by record

Decided by Li Wei on 27 Dec: no key and no lock on the names, but links by record, as in Odoo. **The standard places of a warehouse can be renamed now.** The request of the afternoon not to rename them is withdrawn.

**Five new fields on Warehouses**, hidden one-way relations to Locations. *View Location* was there before.

| Field | Alias, as in Odoo | The place |
|---|---|---|
| *Location Stock* | `lot_stock_id` | *Stock* |
| *Input Location* | `wh_input_stock_loc_id` | *Input* |
| *Quality Control Location* | `wh_qc_stock_loc_id` | *Quality Control* |
| *Packing Location* | `wh_pack_stock_loc_id` | *Packing Zone* |
| *Output Location* | `wh_output_stock_loc_id` | *Output* |

- *Warehouses that were there:* all 30 were filled, archived places included, and read back. 23 have all five links. Klang has one, because it only has a *Stock*. Six old archived demo warehouses (Melaka, Ipoh, Penang, Johor Bahru, Kuala
  Lumpur, Seremban) have no standard places, so nothing to link; the places would be made and linked when their steps are changed. No link is missing and none leads to another warehouse.
- *New warehouses* get all five links by themselves. A place is only made while its link is empty, as Odoo does it (`addons/stock/models/stock_warehouse.py`, `_create_missing_locations`), so a new name never makes a second place.

**Ten workflows take the place from the link** and no longer look for a name. Ours: *internal stock generate/update*, *Inventory - warehouse steps*, *Inventory - Buy to Resupply switches the warehouse's Buy rule*, *Inventory - Archive one
location*. Last changed by hong (Travis): *Inventory - Manufacture to Resupply switches the warehouse's Manufacture rule*, *Inventory - Replenish a product*, *Inventory Sub - Purchase line to Stock Move*, *Validate Scrap (Native)*. Last changed by
Casimir: *Inventory - a reordering rule's Warehouse sets its Location*, *Inventory Sub - one resupply route*. Each was read live right before; only the steps that find the place are different, all other work of the colleagues is still in them.

**Two forms:** Reordering Rules › *Location* is the *Location Stock* of the chosen *Warehouse*; Scrap › *Source Location* is the *Location Stock* of the first active warehouse (since 29 Dec the first by *Sequence*).

**The scrap place** is not a field of the warehouse in Odoo. *Scrap Location* is the first made place of the type Inventory Loss (`addons/stock/models/stock_scrap.py`, `_compute_scrap_location_id`). EMS does the same now, so a new scrap proposes
*Inventory adjustment* where it proposed *Scrap* before; *Scrap* can still be chosen. *Inventory adjustment* has an account (611100), *Scrap* has none.

**Archiving** the stock place of an active warehouse is refused with Odoo's sentence: "You cannot archive location … because it is used by warehouse …".

**Tested on the screen, 19:22 to 20:12.** No run of the ten workflows failed, and the test data were put back.

| Where | What was done | Result |
|---|---|---|
| Test warehouse with all five places renamed | Steps 3 → 2 → 1 → 3, *Buy to Resupply* and *Manufacture to Resupply* off and on; two new reordering rules, *Order*, *Replenish*; a purchase order received over three steps; a receipt typed by hand; a sales order picked, packed and shipped; a supply from another warehouse; *Archive* of the stock place | Right. No second place, no empty *Location*, all quantities right, the last one refused |
| Test warehouse with its old names | The same changes of steps and resupply; a reordering rule moved to it, ordered and received | As before |
| New warehouse | Made with one step, then three | Five links, five places, nine operation types, all rules |
| As *Inventory Administrator* and *Inventory User* | The form of a new reordering rule; three scraps | Filled in by themselves, done |

**How to use a link in a workflow of yours:** *Retrieve Related Record* on the warehouse's link, then a short code step that hands on its Record ID or the word `none`, then *Get Single Data* with that value as Record ID. Without the code step the
run fails when the link is empty (P33 in `TRAPS-HAP-CLI-0.9.md`).

**Still found by a name or by a fixed record on 27 Dec; Inventory's own were changed on 28 Dec, see part 3A below** (complete list since 28 Dec: [`inventory-vs-odoo19/found-by-name.md`](inventory-vs-odoo19/found-by-name.md))**:** *Inventory Sub - one resupply route* finds the two transit places and the operation types *Pick* and *Pack* by name; *Apply* and *Inventory - count selected balances* hold the record of
*Inventory adjustment*, the two resupply workflows (Buy, Manufacture) that of their route. Repair and Unbuild Orders look for *Scrap* and *Stock* by name: asked of hong (Travis) in `CLAIMS.md`.

**An older fault, found on the way; repaired on 28 Dec, see part 3A below.** When only the *name* of a place is changed through the API, places below it can keep the old path. *Inventory - Location full path* writes the paths below, but *Full Location Path* is itself one of
the fields that start this workflow: each place below starts it again, may still read the old path of its parent, and writes it back. It happened to three places on 27 Dec at 20:10. On the screen the paths were right each time. Import and
bulk edit were not tried.

**Nine more workflows search by a Record ID that can be empty,** and would fail then. Six are Inventory's: *Add Shipping*, *Inventory - Return for Exchange* and *Inventory - an operation's Deadline sets its transfer's Deadline* (these three last
changed by hong (Travis)), *Inventory - A product added by hand to a confirmed transfer*, *Inventory Sub - an open operation follows its order line*, *Inventory Sub - print a package label*. Three are Casimir's: *Contacts Sub - Merge a contact into
another*, *Invoicing Sub - A reversal's match takes its number*, *Manufacturing Sub - Stock follows the components*. None of them has failed for this reason since 15 Dec (run history read on 27 Dec, 20:41). Nothing was changed.

**Activities:** the hidden member field *Auth Owner* had Li Wei as its default. No workflow, view, rule, button, print template, page, chart or code uses it. The default was cleared at 20:35; the field and the 180 old activities that hold Li Wei stay as
they are. A new activity has it empty (seen at 20:37). The field has the setting *Member*, so the person in it counts as a member of the record; nobody but Li Wei, who is an administrator, was ever in it.

### 28 and 29 Dec: part 3A, quantities, dates and documents as in Odoo

Done on 29 Dec. Two points wait for the owners of other modules (`CLAIMS.md`): goods that are added to a done delivery reach its sales order (Casimir), and a purchase line keeps its price when a rule adds to it (hong (Travis)). The test data was put
back on 29 Dec: open documents cancelled, the stock of the test products at 0, the test rules, routes, places, products and the three test warehouses archived; nothing was deleted. Each point was tried in the app "test" first and then done on the screen in EMS with test data (S-816 and later in [`inventory-vs-odoo19/tests.md`](inventory-vs-odoo19/tests.md)).

**A chain of rules makes all its transfers at once** (live since 03:09)

- *Order* on a reordering rule, and *Confirm* of an order whose line has a route, make one transfer for each step at the same moment. The first is Ready or Waiting, the others are *Waiting Another Operation*. Each has its own date: the lead times of the
  rules lie between them. *Next Transfers* shows the chain.
- *Trigger Another Rule* and *Take From Stock, if unavailable, Trigger Another Rule* go on to the next rule, also into another route, a purchase or a manufacturing order. With "if unavailable" only what the stock lacks is ordered.
- A partial transfer splits the ones behind it: what has arrived becomes Ready, the rest waits for the backorder. *Cancel* follows *Cancel Next Move* of the rules along the whole chain; a transfer that stays takes its goods from the stock.
- The parts of a kit follow the route of the order line.
- **Rules that lead in a circle are refused** before anything is made. *Replenishment Result* names the rules. Tried in the app "test" only, on purpose.
- *Runs:* one for each later transfer when the chain is made. The push that made it before is saved later.
- *Workflows:* new are *Inventory Sub - one later transfer of a chain of rules*, *Inventory - What the rule of a transfer takes from another rule is ordered*, *Inventory Sub - what waited for one cancelled operation*, *Inventory - What was ordered or
  assigned does not come, along the chain*. Changed: *Inventory Reordering: Order*, *Inventory Sub - push one done move*, *Inventory Sub - goods for an operation arrived*, *Inventory - a cancelled operation cancels the next ones*, the sub-process
  for the parts of a kit, *Inventory - A transfer that waits for another operation says so*.

**A reordering rule on *Auto* orders at once** (live since 04:58)

- An operation that waits for goods, or whose demand is changed, asks the rule on *Auto* of its place, or of the nearest place above it. The rule orders when its forecast is below *Min*, up to *Max*.
- About 15 seconds later one run orders all rules of the warehouse that were asked, one after the other, so one vendor gets one request for quotation. From *Confirm* to the purchase line it took about 35 seconds. When the warehouse was looked at in the
  same minute already, the next look comes at the start of the next minute, up to a minute later. The daily run at 05:30 stays as it was.
- **The same shortage is ordered once.** Only one run can order a rule at a time; a second one, or a person who presses *Order* in that moment, is told so. Tried with three orders confirmed together, with *Order* pressed while the automatic run was on its way,
  and by script with two runs in the same second, three times.
- *Runs:* for each moment and warehouse one run of the look and one of *Order* for each rule that was asked. One order with two products and two rules used 3 runs more; three orders confirmed together also used 3.
- As in Odoo, a transfer that a rule made does not ask by itself. EMS does a little more: when the place that such a transfer takes from has a rule that buys or manufactures, that rule is asked too.
- *Workflows:* *Inventory - Goods an operation waits for are asked of the automatic reordering rule of their place* and its twin *Inventory - A changed demand is asked …* (change both when you change one), *Inventory - Automatic reordering rules that were
  asked order a moment later*. Switched off: the old *Inventory - A reordering rule that was asked orders a minute later* (ZZ obsolete). Hidden service fields: two on Reordering Rules, two on Warehouses. A third one on Reordering Rules was not needed and is called *ZZ obsolete – Asked For (Service)*.

**Goods past their removal date are not free** (live since 06:30)

- *Stock › Free To Use* leaves out lots whose *Removal Date* is over, except what is already reserved. *On Hand* stays. *Forecasted* of the product and *Forecast* and *To Order* of its reordering rules leave them out too. It happens at the very minute of the
  removal date, and within seconds when the date is changed.
- Such a lot is never reserved by itself. A person can still choose or scan it; *Validate* then asks for *Accept Expired Lots*, as before.
- The product must have a removal date on its lots; nothing changes for other goods. 18 old lots were past their date and were marked; all belong to test products.
- *For your workflows:* read *Free To Use* when you promise goods. When a person may also take an expired lot, read the hidden field *Not Reserved (Service)* of the same worksheet: it is On Hand less Reserved, as *Free To Use* was before.
- *Workflows:* new are *Inventory - A lot reaches its removal date* and *Inventory - The removal date of a lot was changed*. Changed: *Products - On Hand and Forecasted follow the stock moves*, *Inventory Reordering: Refresh Replenishment* and *: Order*,
  both *Inventory - allocate stock*, *check posting availability*, *a line takes more from its own stock*, *refresh a posted line's stock balance*, and the scan screen (its copy in `screens/` is the live one).

**Each operation of a transfer keeps its own date** (live since 07:41)

- An order, a purchase and a rule give every operation its own *Scheduled Date* and *Deadline*. The transfer shows the earliest of its open operations, or the latest when its *Shipping Policy* is *When all products are ready*.
- A date that a person types on the transfer, or on its batch, goes to all its open operations. A date typed on one operation changes only that one, and the transfer follows. A new *Delivery Date* of a sales order moves the deadlines only; a new
  *Expected Arrival* typed on a purchase order moves its open receipts.
- **Planning issue:** when an earlier transfer brings the goods later than the next one is planned, the next one shows *Planning Issue: Goods Arrive On* with that day. The line goes away by itself when the dates fit again.
- *Purchases:* each operation of a receipt has the *Expected Arrival* of its own line. A day that was only worked out from the lines is no longer written on the whole receipt; a typed day still is. A request for quotation that a reordering rule or a dropship
  makes has its *Order Deadline* at noon of the day, and its lines keep their own days of delivery. Requests made before 08:15 keep one day for all lines.
- *Before scheduled date* (reservation method of an operation type): the day is worked out for each operation. The transfer is still reserved as a whole, on the day of its first operation.
- *Not done, a proposal for Li Wei:* in Odoo a new deadline also moves the deadlines of the transfers before and after it, for example the day promised to a customer when the vendor is late. EMS keeps the promised day and shows the planning issue instead.
- *Runs:* a new transfer needs one run less than before; a date typed on a transfer costs one run for the transfer and one for each operation.
- *Workflows:* new are *Inventory - an operation's dates set its transfer's dates*, *Inventory - goods that come too late for an operation are a planning issue* and *Inventory Sub - one operation takes its own reservation day*. Changed: *Inventory - a
  transfer's new Scheduled Date goes to its operations*, *Inventory - Initialize Transfer Draft*, *Inventory Sub - Purchase line to Stock Move*, *Inventory - a new Expected Arrival on a purchase order goes to its open receipts*, *Inventory Reordering:
  Order*, *Inventory Sub - buy one dropship line*, *Inventory Sub - when one transfer reserves its goods*. Switched off: *Inventory - an operation's Deadline sets its transfer's Deadline* (ZZ obsolete). New fields on Transfers: *Planning Issue: Goods
  Arrive On*, and hidden ones on Transfers and Stock Moves.
- *When you write the date of a transfer in a workflow of your own:* write *Scheduled Date* on the transfer, its operations follow. When its operations shall have different dates, write them on the operations only.

**A done transfer can be corrected: Unlock and Lock** (live since 11:43)

- *Transfers › Undo or Stop › Unlock* opens a done receipt, delivery, internal transfer or dropship. *Lock*, the first button of an unlocked transfer, closes it again. As in Odoo only an inventory administrator may press them (role *Inventory
  Administrator* and the administrators of the app); a transfer stays unlocked until somebody locks it.
- **What can be corrected** under *Detailed Operations*: *Quantity* (0 when goods never moved), *Lot/Serial Number*, *From*, *To*, *Source Package*, *Destination Package*, *Owner*. *Add a Line* adds goods that were forgotten, also a product that was not on
  the transfer. The product, the unit and the demand stay as they are, as in Odoo.
- **What follows:** the stock at both places, the operation, On Hand and Forecasted of the product, the received quantity of the purchase order, the delivered quantity of the sales order, the value of the operation, the stock report. When less is left than
  is reserved, reservations are given back; when goods became free, transfers that wait can take them.
- **What is refused** is put back, and a card says why: a tracked product without its number, a serial number twice or with a quantity other than 1, a number of another product, a change on a locked transfer. Goods that have left already can be corrected
  all the same; the stock then goes below zero, as in Odoo.
- *Not offered* on manufacturing and repair transfers: their orders would not know of the change. *Effective Date* stays read-only, and goods that are added to a delivery do not come onto its sales order (asked of Casimir).
- *Runs:* five to nine for each correction, and the usual ones of a done operation. Mostly 3 to 12 seconds, when the platform is busy up to a minute or more.
- *Workflows:* new are *Inventory - A line of a done transfer was corrected*, *Inventory - Unlock a done transfer*, *Inventory - Lock a done transfer* and the sub-processes *one correction after the other*, *one done line is posted again*, *one stock balance is
  worked out again*, *a done line gets its posted values back*. Changed: *Inventory - A detailed line added by hand gets its operation, unit and places*. The two rules *Inventory: completed operations are read-only* leave these fields to two new rules.
- *For your workflows:* a workflow or an API call that writes a done line is not a correction: nothing is posted again. Press the buttons, or leave done lines alone.

**Records are found by record or key, not by name** (live since 14:46; complete list: [`inventory-vs-odoo19/found-by-name.md`](inventory-vs-odoo19/found-by-name.md))

- The routes *Buy*, *Manufacture* and *Dropship* have a hidden *System Route Key* (`buy`, `manufacture`, `dropship`), as *Replenish on Order (MTO)* had (`mto`). The activity type *To-Do* has a hidden *System Key* (`todo`). These records can be renamed or
  translated now.
- Every warehouse has two more hidden links, *Internal Transit Location* and *Inventory Location*, filled for all warehouses and by themselves for new ones. Resupply between warehouses, *Apply* and *Apply All* take the place from there.
- *Resupply From*, *Archive* and *Unarchive* of a warehouse, *Buy to Resupply* and *Manufacture to Resupply* find their routes, rules and operation types by key. *Archive* also switches off the rule with which another warehouse supplies the archived one, and
  *Unarchive* switches it on again.
- When a route gets another name, the hidden route texts of the categories and package types that use it are written again.
- *Paths of places:* a new name reaches all places below, also when several places are renamed at once through the API. Before, a place below could keep the old path. A place that is made below a place of a moment ago takes the name of its parent while the path is not there yet; three or four levels made by a script within one second can stay incomplete (see `TRANSFER-TO-CUSTOMER.md`).
- *Unit of a purchase:* the reordering rule takes the unit of the vendor's price by record.
- *Also repaired:* a push rule now works after an operation type without a warehouse, and a count that is typed and taken away again no longer ends in a failed run.
- *Workflows:* new are *Inventory - A route has another name: the categories and package types that use it* and its two sub-processes. No id of a route, rule, place or activity type stands in an Inventory workflow any more.

**Operation type *Cross Dock*** (live since 15:13)

- A warehouse that receives in two or three steps and delivers in two or three steps gets the operation type *Cross Dock*, from *Input* to *Output*, as in Odoo. With other steps it is switched off. Warehouses that exist already get it the next time their steps are
  changed.

**One transfer at every step for all lines of an order** (live since 22:30)

- Lines of an order that go the same way share one transfer at every step, the parts of a kit too. Before, three lines with a route of their own made three transfers for each step. As in Odoo, goods that leave from another place have a delivery of their own.
- A line that is added or raised later joins the open transfer of each step. When a step is done already, a new transfer is made for it.
- The order is reserved once, and what it waits for is ordered once, at the end; before, every line did it for itself. From *Confirm* until everything was reserved it took 34 seconds with one line, and 89 seconds with four operations over three steps.
- *Workflows:* changed are *Inventory - Sales Order creates Delivery*, *Inventory Reordering: Order*, *Inventory Sub - One line of a confirmed sales order reaches its delivery* and *- One kit line …*, *- one later transfer of a chain of rules*,
  *- what an operation waits for is ordered*.

**A lowered order line lowers every open step** (live since 23:59)

- When a line of a confirmed order is lowered or set to 0, the steps before its delivery ask for less too, not only the delivery. What was added last goes first; an operation of which nothing is left is cancelled. A line on a request for quotation follows and keeps
  its price; for a purchase order and a manufacturing order the people are told, as before.
- What was moved already stays where it is, and the people are told how much and where. *Odoo* makes a transfer back for it (item C-367).
- A delivery that is cancelled by hand, and a *Demand* that is typed on a transfer, do not change the steps before it. That is so in Odoo too; EMS tells the people.
- *Workflows:* new are *Inventory - Less is needed of what was ordered, in every step of the way* and its sub-processes *less is needed, one operation after the other*, *less is needed of what was ordered for one operation*, *one operation of a rule asks for less*,
  *the lines follow a changed demand, as a sub-process*. *Inventory - Less is needed of what was ordered* now looks only after changes that a person makes. Changed: *Inventory Sub - an open operation follows its order line* and *- what an operation waits for is ordered*.

**Goods find the transfer that waits for them** (live since 23:02, the last part since 29 Dec, 02:22)

- A push rule is left out when a transfer waits for the goods at this place already. Before, a push rule without a step could send them on to a shelf although a delivery waited for them.
- When one of several operations of a transfer is cancelled, only what waits for this one is cancelled with it.
- Goods that are made or bought for a rule on a shelf: EMS looks where the lines arrived, no longer only at the place on the operation (asked by Casimir). On the shelf or below it, the delivery is reserved. When they stop above it and nothing brings them on, the delivery
  no longer waits for them and looks for stock itself.
- A transfer whose goods are assigned to a receipt (*Allocation*) says *Waiting Another Operation*; *Unassign* brings back *Waiting*.
- *Workflows:* *Inventory Sub - push one done move*, *- what waited for one cancelled operation*, *- goods of one operation arrived: who waits for them?*, *- assign one operation to a receipt*.

**A transfer that is planned for another day changes the reordering rules** (live since 29 Dec, 02:09)

- A new *Scheduled Date* on a transfer lets the rules of its products work out *Forecast* and *To Order* again, about half a minute later. Before, they did so at the next event of the product or in the morning at 05:30; a date that is typed on one operation, and not on
  the transfer, still does.
- *Workflow:* *Inventory - a transfer's new Scheduled Date goes to its operations*.

**Lead times, and a date that belongs to its own line** (live since 29 Dec, 03:04 and 03:28)

- *Days to Purchase* on the company (built by Casimir, empty = none): the days that a buyer needs to confirm an order. A reordering rule that buys asks that many days earlier, and its new request for quotation has this day as its *Order Deadline*.
- The lead times of all rules on the way count now, not only those of the vendor: in the *Deadline* of a reordering rule and in the day until which its *Forecast* looks. Before, they were used only for the dates of the transfers.
- When a rule adds goods to an open request for quotation that have to be ordered earlier, its *Order Deadline* comes forward. The lines that were there keep their day.
- *Replenish* on a product with a *Scheduled Date*: the date belongs to the line that it makes. Before, a line that was added to the same request later took this date too, because the date counted as typed on the order.
- *Not as in Odoo:* without a vendor price Odoo adds 365 days, EMS adds none. A product that is made counts no days of its own, because *Bills of Materials* have no *Manufacturing Lead Time* (item I-160).
- *Workflows:* *Inventory Reordering: Refresh Replenishment*, *Inventory Reordering: Order*, *Inventory - Replenish a product*, new *Inventory Sub - the date asked for goes to its own purchase line*.

**Places of a contact** (live since 29 Dec, 04:00 and 04:14)

- *Vendor Location* and *Customer Location* on a contact (built by Casimir, empty = the usual place). A receipt of a vendor with a place of its own comes from there; a dropship goes from the vendor's place to the customer's place.
- On a transfer that is made or changed by hand, *Source Location* or *Destination Location* follow the contact and the operation type. Only a vendor's place, a customer's place or an empty field is replaced; an internal transfer, a receipt from a transit place and a
  return keep their places. (Odoo puts the vendor's place on a receipt from a transit place too.)
- *For builders:* six hidden look-ups on Transfers (*… (Service)*, nothing is stored) and events on *Contact* and *Operation Type*. On a saved record, an event knows a field of a related record only when a look-up of the same form uses it; else it writes an empty value.
- There can be several places of the types *Customer* and *Vendor* now. A step that looks for the usual one takes the oldest active one; please sort by *Created* in new steps.
- *Workflows:* *Inventory - Purchase Order creates Receipt*, *Inventory - warehouse steps*.

- *The next transfer* of a push rule and the goods in exchange for a return name the place where the goods end, also when it is a customer's own place (04:56 and 05:02). Goods for different end places get transfers of their own.
- *Deliveries of sales orders* (06:05): the delivery goes to the *Customer Location* of the *Delivery Address*, with one or several steps, with a route of its own and with kits. Only a place of the type *Customer* counts here. A new *Delivery Address* on a confirmed order takes the
  open delivery, its operations and its detailed lines along (06:16).
- *Workflows:* *Inventory Sub - push one done move*, *Inventory - Return for Exchange*, *Inventory - Sales Order creates Delivery*, *Inventory Sub - One line of a confirmed sales order reaches its delivery*, *- One kit line …*, *- which rule of its own route brings an order line to the
  customer*, *- Sales line to Stock Move*, *- one component of a kit line joins its delivery*, *- The moves of one delivery take its address*.

**Days before the promised date** (live since 29 Dec, 06:05)

- *Security Lead Time for Sales* on the company (built by Casimir, empty = none): a delivery is planned that many days before the promised day. *Scheduled Date* is the earlier day, *Deadline* stays the promised day. What the delivery waits for is ordered for the earlier day.
- The company's *Shipping Policy* and these days were set for three minutes for the test (06:20 to 06:23) and put back.

**A dropship line after *Confirm*** (live since 29 Dec, 06:34, corrected 06:40; asked by Casimir, Q5)

- A line that is added to a confirmed order, or raised, is bought by itself, on the open request for quotation of the vendor when there is one. A lowered line lowers its request.
- What the buyer decided stays: a request that was cancelled by hand or a quantity that was raised by hand is not touched while the order line itself does not change.
- A purchase that the vendor has already is never changed. The order's *Delivery Message* and a notice to the salesperson and the buyer say how much is too much. (Odoo changes nothing there either, and says nothing.)
- *Workflows:* new is *Inventory Sub - What is bought for a dropship line follows the order*. Changed: *Inventory - A changed line on a confirmed sales order asks for a delivery check*, *Inventory - The deliveries of a confirmed sales order follow its lines*,
  *Inventory - Sales Order creates Delivery*, *Inventory Sub - buy one dropship line*.

**Several routes on one order line** (field changed by Casimir on 29 Dec; our side live since 07:18, the steps before the delivery since 07:34)

- *Routes* on an order line takes several. As in Odoo, a route that the product has itself comes first, then the route with the lowest *Sequence* that has a rule to the customer. This holds against *Dropship* and *Replenish on Order (MTO)* too. When none of the routes leads to a
  customer, the routes of the product count.
- The steps before the delivery are looked up in all routes of the line. The later ones follow the route that was found for the step after them; Odoo looks in all of them again. It makes a difference only when one way is spread over two routes.
- *Workflows:* *Sales - a line bought for dropship*, *Inventory Sub - which rule of its own route brings an order line to the customer*, *Inventory Sub - what an operation waits for is ordered*.

**Two notices on products** (built by Casimir on 28 Dec, tested on 29 Dec): *Tracking* is switched on while there is stock without a lot; *Purchase* is taken off a product with the route *Buy*. The person gets a notice after the change is saved; in Odoo it is a window in the form.

**Small items** (live since 21:00)

- *Sequence* is shown on Routes and on Stock Rules: the smaller number is tried first. Both lists stand in this order.
- *Shipping Policy* on Operation Types of internal transfers: new transfers of the type take it over. All types have *As soon as possible*, as in Odoo. A receipt no longer asks for a Shipping Policy.
- *Refused:* the same tag in *Must Have Tags* and *Excluded Tags* of a delivery method; *Inventory Loss* as the type of a place where manufacturing puts its goods; another product for a lot that was moved before; *Put In Pack* of a batch for transfers of different
  delivery methods.
- *Said in a card, nothing is stopped:* the *Source Location* of a transfer was changed while goods were reserved; a serial number is counted at a second place; a putaway rule with *Closest Location* asks for a storage category that no place there has.
- A done scrap is closed after about 30 seconds, no longer after five minutes.
- *Replenish* on a product asks for a *Vendor* by the key of the route, and the list of *Stock Valuation Account* on Locations stands in the order of the codes (both with Casimir).

**The old ways, tested again on 29 Dec after all these changes** (S-1010 to S-1018, S-1031, S-1032, S-1064 to S-1072, S-1087 to S-1089, S-1093)

- Receipts in one and in three steps, deliveries in one and in three steps, kits, returns, backorders, *No Backorder*, goods bought or made for an order, goods assigned from a receipt, cancelled receipts and orders; dropship on 28 Dec. All of them work as before.
- 14 items of the list that no test had used before were tested too. The *Shipping Policy* set for the whole company followed at 06:20 (S-1075, S-1078).

**Our mistakes on the way**

- 03:04 to 03:28: *Inventory - a cancelled operation cancels the next ones* had a wrong filter. Three runs of hong (Travis)'s test failed at 03:27 because of it. Nothing was cancelled wrongly.
- 04:58 to 05:38: a rule on *Auto* that was asked in the same minute as an earlier run waited for the next run. Only our own test rules were hit, nothing was ordered twice.
- 04:58 to 13:10: a manufacturing order that a reordering rule made had no *Made For*, no *Sales Order* and no order in its *Source* (8 orders). Found and repaired by hong (Travis).
- 15:44 to 16:33: *Inventory Sub - which rule of its own route brings an order line to the customer* read the rules without their sort order. No wrong result is known: the step after it sorts by itself.
- 22:30 to 23:29: since the lines of an order share a transfer, cancelling one operation could have cancelled or let go the other operations of the same product on the next transfer. Found by reading, repaired; no case is known.
- 29 Dec, 04:05 to 04:14: on a saved receipt or delivery, another contact without a place of its own emptied *Source Location* or *Destination Location*, and the form could not be saved until a place was chosen. Nothing wrong could be saved.
- 29 Dec, 03:59 to 04:35: our test place was a second place of the type *Customer* while some steps still searched "the" customer place without an order. No wrong record was found. These steps have an order now.
- 29 Dec, 06:34 to 06:40: a lowered dropship line did not lower its request for quotation. The function was six minutes old; only our own test order was touched.

### 29 and 30 Dec: part 3B, the daily screens, prints and reports as in Odoo

Three sessions of Li Wei worked on it side by side. Each point was tried in the app "test" first, also the case in which it must not work, and then in EMS with test data (S-1094 to S-1252 and A-2004 to A-2036 in
[`inventory-vs-odoo19/tests.md`](inventory-vs-odoo19/tests.md)).

**Transfers**

- *Detailed Operations* has a tab of its own. The tab *Operations* shows only its own table, as in Odoo.
- A return shows the quantity of its lines at once, with their lots. Before, an operation could show 0 for some seconds after *Create Return* while its lines held the goods. *Clear* also empties lines with lots and serial numbers, and lots that came
  back already are not offered again.
- *Mark as To Do*, *Check Availability*, *Unreserve*, *Validate* and *Print Labels* work for ticked transfers (tried with 20). Each partly done transfer asks for itself, *Create Backorder* or *No Backorder*, and keeps its own answer.
- **When do the goods come?** Each operation that waits has the sign *Forecast* beside *Demand*: *Available*, *Exp dd/mm/yyyy* (orange: in time, red: too late) or *Not available*. The lists show the worst of a transfer as *Availability*, and the saved filter
  *Late Availability* finds what will be late. It is worked out when an operation begins to wait or its demand or date changes, every hour for goods whose stock or arrivals changed, and every morning at 06:40 for all. Free goods and arrivals are given out in
  the order of the *Scheduled Date*. *Runs:* two for each operation that begins to wait, and one for each waiting operation of a changed product per hour.
- A detailed line that must not go on is named by product and lot (*Validate*, *Check Availability*, *Mark as To Do*).
- *Generate Serials / Lots* asks for *Quantity Received* when the product has lots; it starts with the quantity of the operation.
- An operation that is added to a draft transfer without an *Operation Type* takes the type of the transfer (30 Dec). The reports by operation type had left such operations out.
- Labels show prices in the currency of the company. *Add Shipping* and the shipping cost of a validated delivery use the currency of the order. That was Inventory's part of "RM".

**Counts**

- *Apply All* asks for *Inventory Reason*, *Counting Date* and *Accounting Date* for all ticked lines. The moves carry all three. A counting date in the future is refused. The value of a count and its journal entry still take the day of the posting (request to
  Invoicing in `CLAIMS.md`).
- *Request a Count* has the tick *Show Expected Quantity*, off as in Odoo. Without it the count sheet and the scan screen leave the quantity out. The lists *Physical Inventory* and *Counts Due* show *On Hand* all the same, as in Odoo. A line that nobody asked to count shows it as before.
- The saved filter *Conflicts* on Stock lists the lines whose stock changed since they were counted; *Moved Since Count* says by how much. What to do with them is chosen in the window of *Apply All*.
- *Count Sheet* can be printed for ticked stock lines, also for a whole location as before.
- *Done By* stands on every detailed line that Inventory posts, in *Moves History* and in *Inventory Adjustment History*. Lines from before 29 Dec have none.

**Lots and expiration dates**

- An *Expiration Date* can be typed on the line of a receipt; the new lot takes it, and its other dates follow. For a lot that was moved before, and for goods without expiration dates, the typed date is taken back with a card.
- *Expiry Status* is a coloured sign on the lot, the stock line and the detailed line: *Expiring* from the *Alert Date*, *Expired* from the *Expiration Date*. It is looked at every morning at 06:15 and when a date or the product of the lot changes.
- A lot knows its *Customers*, *Sales Orders*, *Purchase Orders* and the *Quantity at Customers*, also when it was used in a product that was made and sold (one step down). The saved filter *At Customer* lists what customers have now. 545 older lots were
  filled. A contact has the tab *Lots/Serial Numbers*, with the lots of the contacts one level below it.
- At the *Alert Date* a lot with goods on hand gets a to-do for the *Responsible* of the product, who is told about it. Without a *Responsible* the to-do has no name.

**Rules, routes and the scheduler**

- *What This Rule Does* on a stock rule says in words and with a small picture what happens. It follows while the form is filled in.
- *Run Scheduler* on *Inventory Operations › Stock Metrics* starts the three runs of the morning, one after the other. It takes about 17 minutes and about 230 workflow runs; a second start in that time is refused, and the person who pressed gets a notice at the
  end.
- The routes of up to five product categories above a category count, the nearest first. *Route Names (text)* on Product Categories, which workflows read, therefore holds more than names now: `key:…` and `id:…` of each route, and `^` before the ones of the
  category above.
- When a rule on *Auto* cannot order, the *Responsible* of the product gets one to-do on the reordering rule, not one each day. When goods of a confirmed order cannot be ordered, that person gets the notice too.

**The usual warehouse**

- Warehouses have a *Sequence*; the smallest number is the usual one (Shah Alam has 1, all others 10). The forms of Scrap and Reordering Rules and the receipt of a purchase without *Deliver To* take it.
- **No warehouse is guessed for a sales order any more** (decided by Li Wei on 28 Dec): a new order takes the one that stands in *Default Warehouses* for its salesperson, else the field stays empty and has to be filled. When a workflow confirms an order without
  a warehouse, no delivery is made and *Delivery Message* says so; as soon as a warehouse is chosen the delivery is made.

**Traceability**

- The button *Traceability* on a lot, and in the menu *Show* of a done transfer, opens one report: every step of the lot with date, places and quantity, and through manufacturing, unbuild and repair orders what it was made from and what it went into. Each step
  opens the next one, *Open All* opens everything (80 steps for each press), and a click on another lot shows that lot. *Print* prints what is open; the print *Traceability Report* prints the lines of one lot.

**Replenishment information**

- The button on a reordering rule shows the days one by one up to the date that the forecast looks at, *Min* and *Max* over time against the average use of a chosen period, the vendor prices with the last purchase (*Set as Supplier*), and the other warehouses
  with free quantity and days (*Select Route*; when a warehouse has too little, it asks first). *Order* uses the existing button. OK saves *Min* and *Max*.

**Activities**

- Transfers, lots and batches can have activities: button *Schedule Activity*, tab *Activities*. The document knows its next deadline, the people, the kinds and whether there is a warning (tick *Warning* on the activity). Saved filters *My*, *Late*, *Today* and
  *Future Activities* on the three lists, *Warnings* on Transfers; board *About Transfers* on Activities.
- Since 30 Dec *Next Activity Deadline* and *Activity Warning* are columns of the lists and on the cards. *New Activity* offers *Transfer*, *Lot/Serial Number*, *Batch Transfer* and *Reordering Rule* under *About* too, the column *Document* names them, and *Mark Done* hands
  the document on to the next activity.
- A workflow that adds an activity to such a document has to write the document, set *Active*, and be allowed to start *Inventory Info - Who has a planned activity on a document* (*Settings › Trigger Other Workflows*). Else the deadline is right, but people and
  kinds stay empty.

**Lists: ready-made filters and groups** (30 Dec)

- *Ready-made filters* (Filter › Saved › Public), new: **Transfers** *To Do*, *Starred*, *Scheduled: Before Yesterday, Yesterday, Today, Tomorrow, The Day After Tomorrow, Later*; **Batch Transfers** *To Do*, *Own Fleet*, *Third Party Carrier*, *Scheduled:
  Today, Tomorrow, Next 7 Days*; **Stock Move Lines** *Incoming*, *Outgoing*, *Internal*, *Manufacturing*, *Last 30 Days*, *Last 3 Months*, *Last 12 Months*; **Stock Moves** *Inventory Adjustments*; **Stock** *To Apply*, *Negative Stock*, *Expired Lots*,
  *Alert Lots*, *Transit Locations*; **Lots** *On Hand*; **Packages** and **Package History** *In Internal Locations*, *Main Packages*; **Putaway Rules** *Rules on Products*, *Rules on Categories*. *Transit Locations* finds something only in *Physical Inventory*
  and *Counts Due*: the other lists of stock show internal places only. *To Apply* leaves out a count that was refused before, like the button *Apply*.
- *Quick filters* (on top of the list, some behind *Expand*), new: dates with ready periods and *Designated Time* for a range of one's own on Transfers, Batch Transfers, Moves Analysis, Moves History, Stock, Scrap, Lots and Landed Costs; *Product Category* on Moves
  History, Stock and Reordering Rules; *Storage Category* on Stock; *Location Path* on Stock and *Full Location Path* on Locations (type the short name of a warehouse, for example `KUA/`, and only its places are left; so one warehouse can be counted by
  itself); *Warehouse* and *Destination Location* on Stock Rules; *Package Type* and the two places on Package History; *Batch Transfer* and *Destination Country* on Transfers. Where a text is matched from its beginning, HAP's grey hint says *Search
  termination*; that is only a wrong translation.
- *Available Vendor* on Reordering Rules finds all rules whose product a vendor sells. The names come from the vendor prices and are written with each refresh of a rule, at the latest in the run at 05:30, so a new vendor price shows after that.
- *Groups:* HAP shows 50 groups of a list at most and leaves the others out without saying so (tried with 60: ten were missing). Li Wei decided on 29 Dec that a list gets groups only when there can never be more than 50. Ten lists have them, each a copy of the
  usual list with its columns, buttons and quick filters: *By Status* on Transfers, Stock Moves, Stock Move Lines and Landed Costs, *By Type of Operation* on Transfers, Stock Moves and Operation Types, *By Location Type* on Locations, *By Provider* on Delivery
  Methods, *By Vehicle Category* on Batch Transfers. The groups open closed, with the number of records beside each. For products, places, lots, days and so on there are the quick filters, and the *Operation Deck* has groups for many lists.
- The ten lists are open for the roles that see the list they were copied from, with the same rights. Only the two Point of Sale roles do not get *Stock Move Lines › By Status*, because they see done lines only.

**A long order is reserved faster** (30 Dec; finding E2E-NEW-B34 of hong (Travis)'s test)

- *Seconds from Confirm until 100 lines are reserved:* 694 and 701 on 28 Dec, **220 now**, for the same kind of order (two products, 50 lines each, each product in one place).
- *Before,* from the third operation of a product on, the operations of a transfer were planned one after the other, 4 to 5 seconds each, because each has to see what the ones before it take. *Now* a product that stands three times or more on a transfer is planned
  by itself, all such products at the same time (*Inventory Sub - plan the operations of one product*, and its twin for *Check Availability*). Its operations are planned together when no choice depends on another one: every place that has free goods of it has
  enough for all of them, or there is none at all, or the goods come from outside.
- One after the other, as before, but only within that product: when its stock lies in several places or lots and one of them has less than all operations ask, with free goods in a package, another unit, another source place, an owner, a return, or goods from a
  receipt. An order with 50 lines of one product in one place and 50 of another in two places took 374 seconds. More than 200 operations on one transfer still go one after the other.
- Products that stand once or twice on a transfer are planned as before, all at the same time. The places, lots and quantities were the same in every comparison of old and new.
- *Not changed, still one line after the other:* the button *Check Availability* on a transfer (its workflow has a copy of the old steps of its own), and the goods of a receipt that other transfers wait for: every line that arrives looks for its waiting transfers by itself
  (three lines took 74 seconds). Both can be made faster in the same way.

**Prints**

- The delivery slip lists what is still to come (every open backorder), the packages with their weight, and the expiration date of each lot; a part without content is left out. Picking list, delivery slip and batch sheet show the pieces behind a pack
  ("2 Dozens (24 Units)") and the own text of an operation. A slip that is printed again for a delivery from before 29 Dec, 12:54 has no text and no pieces.

**Charts and reports**

- *Inventory Reporting* has two more tabs. *Stock Age*: value and quantity by product and by the quarter in which the goods came in, lines below zero, products with the most negative stock. *Deliveries*: fill rate, average delay, deliveries done, fill rate by
  product, ordered and delivered by product.
- *Stock Report* (Inventory › Reporting): one line for each product or variant with cost, value, on hand, free, incoming, outgoing and forecasted, for all warehouses, one warehouse or one location with everything below it; a panel with the places, the reordering
  rules, the movements and the forecast of a product.
- *Forecast*: the first tab *By Product* shows a graph over six months, the pairs of supply and demand with *Reserve* and *Unreserve*, and at the start the products that run short. It also opens from the stock report and by *Forecast Report* on a reordering
  rule. The page as it was is the second tab.
- *Product Routes* (button *Routes Report* on Products): the way of the goods through the chosen warehouses, with rules, putaway rules and reordering rules.
- *Stock Report* is open, read only, for *Inventory User* and *Inventory Administrator* since 30 Dec. The other custom roles do not see it.

**Workflows.** New: *Inventory - A lot knows its customers and orders*, *- An expiration date typed on a line goes to its lot*, *- An automatic rule that could not order gives a to-do*, *- A confirmed sales order gets its warehouse afterwards*, *- A waiting
operation says when its goods come*, *- Every morning: when do the goods of waiting operations come*, *- run the scheduler now*, *Inventory Sub - when does a waiting operation get its goods*, *- the routes of a product category below a changed one*, the workflow of the
new button *Print Labels*, *Inventory Info - …* (activities, two and their sub-process) and *Inventory Report - …* (two that open a report). Changed: the workflows of returns, of a corrected transfer, of counts, of labels and shipping cost, *Validate*, *Check
Availability*, *Mark as To Do*, *Generate Serials / Lots*, both ways of a scrap, *Relocate*, *Unpack*, *Revert Inventory Adjustment*, *Lot/Serial from name*, *lot expiry alerts*, the hourly refresh of the stock report, *Initialize Move Draft*, *route names of a
product category*, *Inventory - Sales Order creates Delivery*, *Inventory - Purchase Order creates Receipt* and the two that follow a changed or cancelled order. Switched off: *Inventory - Return line follows Demand* (ZZ obsolete).

**Our mistakes on the way**

- 29 Dec, 10:44 to 10:48: the workflow behind a demand that is changed by hand failed on every call, because a relation had been handed to a code step (point 19 below). About twelve runs failed, all on our own test return.
- Since 28 Dec the same fault slept in the correction of a done transfer with goods of an *Owner*: the stock did not follow. Found by reading, repaired on 29 Dec at 12:03; no real case is known.
- 29 Dec, 12:52 to 13:31: the new button *Print Labels* on Transfers was open to eleven roles for which the old one was closed.

**For the shared files** (not changed by us; for whoever keeps them)

- `build/buttons.py`, *LOOK*: *Traceability* `(TOOL, S('blockchain_symbol'))`, *Replenishment Information* `(TOOL, S('info-point_people'))`, *Forecast Report* `(TOOL, S('chart-growth_finance'))`, *Routes Report* `(TOOL, S('distance_activity'))`. *ORDER*: on
  Transfers *Traceability* in *Show* after *Moves*, and *Schedule Activity* before *Undo or Stop*; on Batch Transfers *Schedule Activity* before *Undo or Stop*; on Reordering Rules *Replenishment Information* and *Forecast Report* before *Archive*; on Products
  *Routes Report* after *Compute Cost from Bill*. The views in EMS stand like this since 30 Dec, 00:16.
- `screens/README.md`: *Stock Report › Report* is `stock-report.report.jsx`, one code with three screens (the name of the record says which one is drawn), written in the parts of `stock-report/`; change a part, run `join.py`, put the joined text into the field.
  *Traceability Report* on Lots & Serial Numbers and on Transfers is the same code twice (constant `KIND`). *Replenishment Information* on Reordering Rules writes only *Vendor*, *Route* and the manual quantity of the rule and presses *Order*. *What This Rule Does* on
  Stock Rules writes nothing.
- `TRANSFER-TO-CUSTOMER.md`, section 4: these screens hold ids of the app, worksheets, views, options and buttons in the constants at their top (`SR` in the stock report, there also the currency sign). The workflows *Inventory Report - Open the routes of a
  product* and *- Open the forecast of a reordering rule* hold the full address of a page in the step that opens it. The three records of *Stock Report* (*Stock*, *Forecast*, *Product Routes*) must go along: each view finds its screen by this name.

### 30 Dec: part 4, larger amounts in one go, and the closing test

Each point was tried in the app "test" first and then in EMS with test data (S-1253 to S-1375 and A-2037 to A-2074 in [`inventory-vs-odoo19/tests.md`](inventory-vs-odoo19/tests.md)). The closing test went once
through parts 1 to 4 on the screen. At the end the quantity on hand of all 29 test products was the same as their posted lines and their done operations.

**Larger amounts**

- ***Generate Serials / Lots*:** up to 1,000 numbers at a time (200 before). 200 numbers take 10 seconds (24 before), 1,000 take 50. One operation holds at most 1,000 serial numbers; the rest goes on a backorder.
- ***Validate*:** more than 200 detailed lines are posted in ten groups at the same time. 200 lines take 82 seconds (350 before), 1,000 lines 6.5 to 7.5 minutes (more than 25 before). Above 200 lines a message says how long it takes; the person can
  go on working. A transfer with more than 3,000 lines is refused. The quantity on hand on the product is right after ten minutes at the latest, because HAP adds up so many new lines slowly; *Inventory Sub - a long transfer is counted again* asks for it.
- ***Print Labels*:** up to 1,000 lines in one print, 26 seconds. **Until 30 Dec a print of more than 200 lines held only the first and the last hundred and did not say so.** New on *Lots & Serial Numbers*: the same button for one lot or for ticked lots.
- **Batches:** up to 300 transfers. *Validate* posts ten at a time: 101 deliveries in 3 minutes (14 before), 300 receipts in 8. Transfers that share a package, a serial number, goods without a reservation or goods whose cost follows the movements
  go one after the other. *Unreserve* of 101 transfers takes 21 seconds (479 before). *Add to Batch*, *Merge*, *Cancel / Detach* and a new *Responsible* work for 300 too; **until 30 Dec these four stopped above 100 without a word.**
- **Many serial numbers at once:** the new button *Choose Serial Numbers* on an operation of a delivery or an internal transfer. Tick the numbers (50 on a page), or type the first number and how many, or paste a list, up to 1,000. They take the place of
  the reserved lines; *Keep Current Lines* adds them. A number that is not in stock, or that another transfer has reserved, is refused with its reason.
- **A numbering for each product** (Odoo's *Custom Lot/Serial* and *Next Serial*): two fields on Products, on the tab *Inventory*, for products with lots or serial numbers. An empty first number in *Generate Serials / Lots* means the next numbers of
  the product, and a new lot that is saved without a number gets the next one; a card says which. The beginning may hold `%(year)s`, `%(y)s`, `%(month)s` and `%(day)s`. The numbers are taken from *Next Serial* in one step, so two people at the same
  moment get different ones. A product without a *Custom Lot/Serial* works as before.

**Found by the closing test and repaired the same day**

- A package with several products did not go along with a delivery or an internal transfer: its goods left and the package lost its place. A package that leaves completely goes along now, as in Odoo; a *Reusable Box* stays.
- After a scrap the package showed its old quantity for five minutes.
- An operation in dozens with twelve serial numbers stayed *Partially Available*.
- The lines of one product did not stand together on the slips and in *Detailed Operations*. They are sorted by product and lot.
- *Allocation:* when the receipt was done, some operations lost their assignment; goods assigned to one delivery could go to another one that had no assignment; goods that were bought for an order were not listed on their receipt.
- *Quantity Received* stood on the page of an operation as an input without effect. It is asked for in the window only.
- Eight functions knew only the English names of statuses and types. They know the Chinese ones too.
- Two receipts of one product posted in the same second: what the first waiting transfer left over stayed free, and the next one went on waiting. After the reservations *Inventory Sub - goods of one operation arrived: who waits for them?* now looks once more
  at what is free and at who comes next (20:29).
- With the fields of Products from 30 Dec: the three texts of a product stand on their prints, and *Expiration Date* on the line of a receipt is asked only for goods that use expiration dates.

**Faster, and the page of a stock line** (Li Wei, 30 Dec)

- ***Validate* has one queue for each warehouse.** Until now it had one for the whole company: while a long transfer was posted, everybody waited. Now only the transfers of the same warehouse wait for each other. A dropship has a queue of its own. The
  queue is the hidden relation *Warehouse (Service)* on Transfers; it is written when a transfer is made, when its operation type changes and before every reservation. **The queue holds only what a person starts with the button.** The run after *Create Backorder* or *No Backorder*, a batch, the
  till, *Produce All* and *End Repair* start *Validate* as a sub-process, and that run begins at once, beside another transfer of the same warehouse (seen on 30 Dec; the [help page](https://help.nocoly.com/workflow/configuration/) says that the step that calls a sub-process decides how it
  runs). It was the same before this change. Average cost and first in, first out were tried with two warehouses in the same
  second: right.
- ***Check Availability*** on a transfer on which products stand three times or more: each product by itself, all products at the same time, as the automatic reservation does since part 3B. 60 operations: 166 seconds (303 before), with the same lines.
- **Goods arrived:** the workflow that gives them to waiting transfers looks only at operations whose goods came to a place inside and that somebody waits for. Transfers that share no product are served at the same time. A delivery of 60 operations: 1
  second (116 before); a receipt of four products for three deliveries: 20 seconds (39 before). Who gets what is the same as before.
- **Stock, where a count is typed** (Li Wei, 28 and 30 Dec):
  - In the lists *Physical Inventory* and *Counts Due*, as in Odoo: *Counted*, *Scheduled Count Date* and *User* can be typed into the cells. *Product*, *Location*, *Lot/Serial Number*, *Package* and *Owner* of a saved line stay closed. A page opened from these two lists has the three fields too.
  - A page opened from *Stock*, *On Hand*, *Reserved Stock*, a package, a lot or a product has nothing to type for a count. There the line *Open Count* says what was counted and is not applied yet. *Count* and *Request a Count* ask for their values in a window, which also says what happens next.
  - A count that is typed again after *Apply* is posted again, once. *Apply* right after typing works too.
  - On a new stock line, on the scan screen and in an import the number is typed as before. From 30 Dec, 19:57 to 23:52 the two lists were closed too.

**More than 100 ticked rows** (30 Dec, 21:05 to 22:40, after the closing test)

HAP lets no step of a workflow read more than 100 ticked records: the run stops at that step and nobody is told. The guard against a double click in these buttons reads them in its first step since 27 Dec. So from then on *Apply All*, *Relocate*, *Revert Inventory Adjustment*, *Order*
and *Order To Max* did nothing at all above 100 ticked rows. The history shows no such press but our own tests.

- All five work above 100 now (HAP lets a person tick 1,000). Tried with 101 rows, except *Order*: it has the same steps as *Order To Max* and was tried with fewer. Above 100 a message says at the start how long it takes, and one says at the end what was done and what was not. The rows go one after the other: *Relocate* and *Revert* take a little more than a second for each, *Apply All* 1 second without and 2.5 with a
  difference, *Order To Max* 3.
- *Set to 0*, *Set to Quantity On Hand* and *Clear* work through the rows at the same time: 101 rows in 14, 15 and 8 seconds (113 and 95 before).
- *Archive* of reordering rules works above 100 too (tried with 101). *Archive* and *Unarchive* of putaway rules, stock rules and delivery methods have a way of their own above 100, six small sub-processes that write the same value as the step for at most 100. **That way was not tried:** the
  sub-processes have no run yet. One or two rows were tried, and those take the old step.
- For routes, operation types and *Merge* of batches a message says "at most 100". It was seen on the screen with 168 archived operation types: nothing changed. On *Merge* it was not seen: the button takes only batches in *Draft* or *In Progress*, and there are not that many.
- *Merge* on Leads (CRM) says above 100 what it says for six to a hundred: "Tick at most five opportunities at a time". Until 30 Dec, 23:41 it said nothing. Tried with 101 leads (nothing changed) and with two (merged as before).
- *Unarchive* on several reordering rules looks at each rule by itself. Until now one ticked rule whose product and place seemed taken held all of them back.

**Pressed again while it still works** (30 Dec, 22:40 to 22:55)

- *Apply All* pressed again while the first press was still working posted a line twice when both runs came to it in the same second: 8 of 12 lines in our test had 2 on hand instead of 1. Before a line is posted now, its run writes the key of the posting into the hidden field *Posting Claim (Service)* of the
  stock line and gets back what stood there. Only the first run posts. *Apply*, *Relocate* and *Revert Inventory Adjustment* have the same protection. Tried with 12 lines each, pressed again after 3 seconds: every line once.
- We read all 21,976 posted lines that carry a key: apart from the 8 of this test none was posted twice.

**Good to know**

- Two people who reserve the same scarce goods in the same second can leave one transfer *Partially Available* although goods are free; *Check Availability* completes it. (Tried at 20:23 with two people, both ways: everything was reserved and no serial number twice.) Two transfers that are the first ever to bring a product to a place in the same second
  can make its stock line twice; the second one stays at 0.
- Places with a storage category: beyond 200 lines on their way the free capacity is not counted exactly.
- *Put In Pack* of a batch takes the goods of at most 100 transfers into one package. The window *Transfers* of a batch takes 100 at a time, the tick in the list 300. At most 100 transfers can be ticked for one print. *Confirm* on a batch works through
  draft deliveries one after the other (12 seconds each), and so does a changed *Dock* (10 seconds each).
- When scarce goods are reserved for a whole batch, urgent transfers come first; the others go ten at a time by date, so neighbours can swap.
- On a receipt the text of the purchase line is printed beside the text of the product.
- Two people who save a new lot of the same product without a number within a few seconds: the second one is refused, because number and product must be unique together. Saved again it works.
- After a refused *Generate Serials / Lots* the values of its window stand on the page of the operation until the next good press.
- A long transfer worked out in one go instead of line by line (about 3 minutes for 1,000 lines) is an idea for later: *Future plan (optional)*, Li Wei, 30 Dec.

**Faults of ours on 30 Dec, all repaired**

- 08:05 to 13:04: the form of a transfer could not be saved, because a hidden field stood on it twice with the same alias. Buttons and workflows were not affected.
- 06:34 to 06:41: the new button *Print Labels* on lots was open to every role for seven minutes.
- 16:48 to 16:50: *Generate Serials / Lots* refused products without a numbering of their own. Only our own test pressed it.
- 17:54 to 19:34: a next step that HAP made after *Validate* (quality control, storage) had no queue and could have been posted beside another transfer of its warehouse. No such case is known; all open transfers have their queue now.
- 18:40 to 18:44: *goods arrived* stopped at its last steps for six deliveries of our own test.
- 27 Dec to 30 Dec, 21:22: *Apply All*, *Order*, *Order To Max*, *Relocate* and *Revert Inventory Adjustment* did nothing above 100 ticked rows (above).

### 31 Dec: two repairs in Purchase and Manufacturing, for hong (Travis)

At Li Wei's word, because hong (Travis) has other work now. Built on the live versions; each workflow has the version before it, and nothing else in them was changed (S-1376 to S-1379, A-2075, A-2076).

- **A purchase line keeps its price** when a reordering rule or another workflow adds to it and no price of the vendor is valid any more (request of 28 Dec). *Purchase - A line takes its vendor's price*, step *Work out price, discount, description and
  delivery time*, has one more input: who changed the line last. A workflow: price, discount and description stay. A person: the product's cost, as before and as in Odoo. A valid price is taken in both cases, and another product, vendor, unit or currency
  is worked out as before.
- **The transfer that brings the components is no longer cancelled in the second it is made** (E2E-MRP-B8). Every changed component of an order starts a run of *Manufacturing Sub - Stock follows the components*, and a later run takes the components over.
  The earlier one then found no operation and cancelled the transfer that the later one was filling. Now it leaves the transfer to the later run (path *There is none, or a later run has it*). Provoked with ten orders before and ten after the repair: before,
  five transfers were cancelled and one order was left without one; after, none, although seven runs were overtaken in the same way. A component set to 0 still cancels the transfer.

### 31 Dec: the points that were "the same, but not tested"

50 points of the comparison with Odoo 19 stood in the app but no test showed that they work. 47 of them were tried on the screen (S-1380 to S-1402): quick filters, lists on the forms, refusals, labels and prints, the scan screen. 45 are the same, four of
these after a repair; two work in another way. Three are left for the acceptance test: the delivery e-mail, the role *Inventory User* on the lines of orders, and a real hand scanner ([`not-tested.md`](inventory-vs-odoo19/not-tested.md)).

- **Stock Moves** has three more public saved filters: *To Do*, *Incoming* and *Outgoing* (Filter › Saved › Public). Odoo's *To Do* takes several statuses, and the quick filter *Status* of this list is set to take one; *Incoming* and *Outgoing* look at both places at once.
- **Moves History** on Stock Move Lines shows done lines only, as Odoo opens it. Its quick filter *Status* could therefore only give an empty list and was taken out. The open lines stand in the list *By Status*, group *To Do*.
- **Package Contents**, the print of a package, has the barcode of the package now, as Odoo's sheet.
- **Operation Type Barcode** and **Location Barcode**: a long name was cut off at the edge of the label; it gets smaller until it fits.
- *Other than Odoo:* *Add to Wave* adds the operations of the wave's own operation type and names the others, Odoo refuses them all. The *On-time Rate* of a vendor counts all orders, Odoo those of the last 365 days.

### 31 Dec: part 5, couriers and deliveries

**All of it, with the set-up at a customer and what is not tried yet: [`COURIERS-2026-12-31.md`](COURIERS-2026-12-31.md).** In short:

- *Delyva*, *EasyParcel*, *FedEx*, *DHL Express* and *UPS* are providers of *Delivery Methods*. *Add Shipping* asks them for the price, *Validate* sends the parcels, *Courier Shipments* keeps number, link, label, customs papers and status of each parcel. No account is entered yet, so nothing real was booked.
- *Transfers* have *Weight for Shipping* (the goods with their boxes and the weights from the scale), the buttons *Send to Shipper*, *Update Tracking*, *Cancel Shipment* and *Print Return Label*, and *Stop*, the place on the tour of a batch.
- *Put In Pack* asks for the package type and the *Shipping Weight* when the carrier is a courier, whatever the operation type says.
- *Operation Types*: *Batch by Carrier* and *Maximum weight* for automatic batches and waves. *Weight* and *Volume* of a batch count the boxes. *Route in Google Maps* opens its way.
- **For other modules:** a delivery method can have a provider that is neither *Fixed Price* nor *Based on Rules*. A workflow that treats every provider but the rules as a fixed price would charge 0 for it. A price for a courier comes from *Add Shipping* only.
- *The rule of the batch form:* the transfers of a batch can be changed while it is *Draft* or *In Progress*, as in Odoo; it was *Draft* only.

### 1 Jan 2027: a new stock line was deleted when *Apply* was pressed right after it

**Seen once,** in a test of the App Owner on 31 December, 23:51: a line with a count was added on *Stock*, *Apply* was pressed four seconds later, and two seconds after that the line was gone. Nothing was posted; the line had to be added again.

- **Cause:** two workflows worked on the new line at the same moment. HAP starts the workflow of an added record about five seconds later. *Stock: a line added for a product and place that already has one joins it* then looks for another line with the same product, place, lot, package and owner.
  *Apply* had written exactly these on the new line a moment earlier, so the workflow found the new line itself, took it for an older one and removed it. It needs an *Apply* about four seconds after the line was added: 1 of 16 trials with the old version (at 4.2 seconds).
- **What it could do:** in that trial the movement was posted although its line was gone, so stock and movements differ by 20. All counts of the app that have no stock line on one side (33) were compared with their movements: only the product of this trial differs (*TEST 4 Wait C*, an archived test product). No other posted count was hit.
- **Repair:** the search leaves out the line itself, and the count of a new line is recorded by one of the two only: by *Apply* when it has the line in hand already, else by the workflow.
- **Tried** on the screen (S-1451 to S-1453) and with 45 lines by script (A-2077): *Apply* 1 to 8 seconds after the line was added, most of them between 3.5 and 5 seconds; with a serial number; for a product and place that has a line already; without a count; and lines that are only added. Each count was posted once, no line was deleted, no run failed.
- **From 00:58 to 01:01** on 1 January a first version was live in which the count of a line that was only added stayed typed on the line and was not recorded by itself. Nobody else added a stock line in these minutes.
- *Not changed:* for a product and place that has a line already the new line goes and its count stands on the older one, waiting for *Apply*. When *Apply* was pressed on the new line, three messages appear; the last one says where the count stands.

### 1 Jan 2027: acceptance test, first part: the role *Inventory User*

Li Wei's account looked at EMS as *Inventory User* (*Select Role*) between 12:17 and 14:41 and did the work of a storekeeper on the screen: in the forms, with the buttons, on the scan screen, and on the phone page in the size of a Pixel 7. The pages were driven with Playwright. **No role was changed, and nobody was given one.** Tests S-1454 to S-1475.

| What was tried | Result |
|---|---|
| Open everything the role may see: 66 worksheets, 179 views, 78 buttons of Inventory, four pages and three of the Operation Deck | Nothing is refused, *New* stands only where the role may add |
| What the role may not do: change a warehouse, delete a transfer, 32 closed buttons (*Unlock*, *Archive*, *Order*, *Relocate* and so on) | Not offered; the server refuses it too |
| Receive, put away, pick, pack, ship, a part only, return, exchange, allocate, scrap | Works |
| Batches and waves | Works |
| Count: on *Stock*, several lines at once, on the scan screen | Works |
| Lots and serial numbers, packages, labels, activities, *Create Repair* | Works |
| Courier buttons without an account | They work and say what the courier did not do |
| Phone: list, form, *Validate*, scan screen | Works. Not with the HAP app, a camera or a real scanner |
| Run history of all workflows, 12:05 to 14:48 | None failed, none stopped |

**Repaired on the way**

1. *Scan screen:* on a transfer that was just started a lot or serial number was refused. It starts the transfer now with its product and counts 1; the number of another transfer opens that one. The copy in `screens/barcode.scan-screen.jsx` is the live one.
2. *Warehouses › Routes:* the window offered *Select Record* and *OK* to roles that may only read warehouses. The list in it is read only now. The settings of all buttons of the app were read: no other button that only shows something lets a person change it.

**Seen, not changed**

- *Operation Deck › Physical Inventory* leaves *Difference* empty for a role in one case: a request to hong (Travis) stands in `CLAIMS.md`.
- A delivery that was assigned to a receipt and loses its reservation with *Unreserve* after that receipt has arrived says *Waiting Another Operation*; Odoo says *Waiting*. *Check Availability* makes it *Ready* in both.
- HAP sends the card on the screen once. A page that has no connection at that moment does not show it, so the results that matter also stand on the record (*Courier Message*, *Operation Result*, *Stock Validation Message*).

**Next:** the second part, below.

### 1 Jan 2027: acceptance test, second part: the role *Inventory Administrator*

The same way as the first part, between 16:52 and 17:53, with the role *Inventory Administrator*: the person who sets up the warehouses and decides what is ordered. Tests S-1476 to S-1497. No role was changed.

| What was tried | Result |
|---|---|
| Open everything: 72 worksheets, 186 lists, five pages | Nothing is refused; every list of the set-up offers a new record |
| A new warehouse with its steps, changed afterwards; shelves, operation type, route and rule, putaway rule, storage category, package type, delivery methods, reasons, pack barcode, scan station | Works; what was made was used for a real transfer: shipped from one warehouse, received and put away in the new one |
| *Archive* and *Unarchive* of each of them | Works. A warehouse with open transfers or goods and a shelf with goods stay, and the screen says why |
| Reordering rules: all buttons, two kinds of supply | Works: one request for quotation and two deliveries between the warehouses |
| *Unlock* and *Lock*, *Relocate*, *Request a Count*, *Set to 0* | Works |
| *Adjust Valuation* and *Landed Costs* | Works, with one point for Invoicing (below) |
| What the role may not do: change products, sales orders, purchase orders | Not offered; the server refuses it too |
| Phone: the list *To Replenish*, a rule and its buttons | Works |
| Run history of all workflows, 16:45 to 18:05 | None failed, none stopped |

**Repaired on the way**

1. *Locations › Putaway Rules* listed only the rules for goods that arrive in the place. It lists those that store to it as well now, as in Odoo. New hidden list field *Putaway Rules* on Locations; the old relation stays.
2. Seven forms were headed *Create Record*: Delivery Methods, Delivery Price Rules, Storage Categories, Storage Capacity Lines, Scrap Reasons, Return Reasons, Barcode. They say what is made.
3. The grey text in *Warehouses › Resupply From* was cut off.

**Seen, not changed**

- *Adjust Valuation* of goods with a fixed cost: the reason of the refusal goes to the message inbox only. Request to Casimir in `CLAIMS.md`.
- A new *operation type* does not propose its two places; Odoo fills them in by the type of operation (B-050, B-051).
- After *New Stock Rule* on a route, and *New Price Rule* on a delivery method, HAP shows *Modifying form data* although the line is saved already. The rule was still there after the page was left without pressing either.
- The page *Settings* shows the cards of all modules to everybody; a card that the role may not open leads to the Operation Deck.

**Next:** the third part, below.

### 1 Jan 2027: acceptance test, third part: two roles at once

As in a small company, where one person has two jobs, between 18:36 and 20:03: *Select Role* with two roles at the same time, every step on the screen in Chrome (Playwright). Tests S-1498 to S-1515: 15 sales orders (S02229 to S02243), 6 purchase orders (P01012 to P01017), 26 transfers. No role was changed, and nothing in Inventory had to be repaired.

| Who | What was tried | Result |
|---|---|---|
| *Purchase User* with *Inventory User* | Order, *Confirm Order*, 6 of 10 received with *Create Backorder*, the rest later, goods back to the vendor, a lot number on a receipt, a changed quantity, *Cancel* | Works; *Received* on the order line is right after every step |
| *Salesperson - Personal Pipeline* with *Inventory User* | Quotation, *Add Shipping*, *Confirm*, delivery; 6 ordered and 4 there: two deliveries; a changed quantity; *Cancel* | Works; *Quantity Delivered* is right after every step |
| The same, and then *Salesperson - Personal Pipeline* with *Purchase User* | One chain over three jobs: a line with the route *Replenish on Order (MTO)* makes the request for quotation, the delivery waits for the goods, they are received and delivered | Works |
| *Salesperson - Personal Pipeline* with *Purchase User* | A customer brings goods back; a cancelled order is used again; the same on a phone size | Works |
| *Purchase User* alone | Order, *Confirm Order*, receipt | Works; the role may receive goods |
| *Salesperson - Personal Pipeline* alone | Own orders only, a quotation, *Confirm* | Works; the delivery can be read, not changed |
| *Inventory User* alone | Delivers what the salesperson sold | Works; the order can be read, not changed |
| Run history of all workflows, 18:30 to 20:07 | | None failed, none stopped |

**How long it takes**

| Step | Seconds until everything is right |
|---|---|
| *Confirm Order*: the receipt is *Ready* | 14 to 16 |
| *Confirm*: the delivery is *Ready* | 18 to 21 |
| Goods arrive: the delivery that waited for them is *Ready* | 19 to 20 |
| The quantity of a confirmed purchase order line is changed: the receipt | 24 to 29 |
| The quantity of a confirmed sales order line is changed: the delivery | 37 to 40 |

Odoo does all of this at once. When the delivery is validated before it has followed, it says that not everything is done, or the difference goes out with a delivery of its own; no goods are lost.

**Seen, not changed**

- While a delivery is posted, its sales order says *Nothing to Deliver* for about six seconds, then *Fully Delivered*. For Casimir, in `CLAIMS.md`.
- After *Validate* has asked about the rest, *Create Backorder* and *No Backorder* stay until the next *Validate*, also when the missing goods are reserved meanwhile. Both still do the right thing then, so they stay.

**What the three parts did not try:** a real phone and a hand scanner, the couriers with a real account, e-mail, several people at the same moment, an import of a company's own products.

### Written down for the next parts

Li Wei's list of 27 Dec, decided on 28 Dec: A belongs to part 3A and is done; B stays as it is for now; C is part 3B, and Inventory's three are done. B and C in more detail: [`inventory-vs-odoo19/new-company.md`](inventory-vs-odoo19/new-company.md#what-is-still-fixed). Everything else that is
missing or different, with its part: [`inventory-vs-odoo19/missing-and-different.md`](inventory-vs-odoo19/missing-and-different.md).

**A. To be made as in Odoo**

1. *Dates of the operations:* done on 28 Dec, see above.
2. *Archive* of a warehouse also archives the rule with which another warehouse supplies it: done on 28 Dec.
3. Decided on 27 Dec, 23:15: *Inventory - Location full path* no longer starts on *Full Location Path* (the older fault above). It saves runs as well. Done on 28 Dec.
4. Decided on 27 Dec, 23:15: *Inventory Sub - one resupply route* no longer finds the transit places and the operation types *Pick* and *Pack* by name: done on 28 Dec.

**B. Fixed Malaysian time: left as it is for now (decided 28 Dec)**

- *Now:* 78 workflows (87 code steps) add eight hours to find the local day: Casimir 48, Li Wei 24, hong (Travis) 6. Inventory has 23 of them: *Apply*, *Check Availability*, *Record Count*, *Inventory - count selected balances*, *- a count is
  applied*, *- a count found more: waiting transfers reserve*, *- a new balance gets its next count date*, *- next count date of a location*, *- a lot's expiry dates follow its product*, *- Relocate one stock line*, *- Replenish a product*,
  *- reserve after confirmation*, *- Revert one adjustment*, *- reverse tracking details*, *Inventory Reordering: Order*, *: Refresh Replenishment*, *: Snooze*, *Inventory Sub - buy one dropship line*, *- check availability*, *- plan reservation
  lines*, *- push one done move*, *- stock report: what is new and what changed*, *- what an operation waits for is ordered*. The 24th is *Mark Done* on Activities.
- *Odoo:* date-times are stored in UTC. "Today" is the day in the user's time zone, which is taken from the browser at the first sign-in (`fields.Date.context_today`). Planning uses the company's time zone, else the user's, else UTC
  (`addons/resource/models/res_company.py`, `_get_company_tz`).
- *HAP:* on SaaS date-times are stored in Beijing time (UTC+8) and shown in each user's own time zone; date fields are not converted ([help page](https://help.nocoly.com/worksheet/time-zone/), 31 Aug 2026). An app can have a time zone for its
  filters such as "Today" ([help page](https://help.nocoly.com/application/app-time-zone/), 19 Apr 2026). The pages do not say that a workflow can read either.
- *Effect:* right for Malaysia, and for Singapore, Hong Kong and China, which have the same time. In another time zone a day would begin at the wrong hour, for example for due dates, count dates and expiry dates.
- *Proposal:* leave it while the customers are in UTC+8. For the first customer elsewhere: one *Time Zone* on the company, which the code steps read instead of the fixed eight hours, in all modules together.

**C. RM (decided 28 Dec): *Companies* has a *Currency* since 28 Dec, and Inventory's three workflows use it since 29 Dec; Casimir's 115 and hong (Travis)'s 11 are open**

- *Now:* 130 workflows (186 steps) write RM or MYR in a text or a code step: Casimir 115, hong (Travis) 11, Li Wei 4. Ours are *Inventory Sub - print labels* (prices on labels), *Add Shipping* and *Inventory - shipping cost of a validated delivery*; the
  fourth, *Inventory - Sales Order creates Delivery*, only has it in the description of a step. Of 81 money fields 41 are set to MYR, 38 have no currency and 2 are set to Hong Kong dollars, probably by mistake (Sales Teams › *Invoiced This Month*
  and a test sheet; the list shows no currency sign). 34 other fields carry RM before or after the number. The till and two sales reports have it in their code.
- *Odoo:* a company has a currency, proposed from its country (`res.company.currency_id`), and every document has its own; amounts are shown with the currency of the document.
- *Effect:* a customer outside Malaysia reads RM on labels, notices and fields.
- *Done on 29 Dec for Inventory's three:* they take the currency of the order, or else of the company. The others belong to Casimir and hong (Travis).

### What another builder needs to know

1. **Workflow runs are limited.** On 25 Dec the organisation had used 866,190 of its 1,000,000 runs of
   December at 07:46, and 908,250 at 16:49; the allowance was raised to 1,500,000 then, and is 2,000,000 now (1,280,671 used on 28 Dec at 00:47). Automated tests in the app used 8,000 to 27,000 runs per hour. When the allowance is used up, no workflow
   starts in any app and nothing says so. Please hold automated tests, or ask the App Owner first.
2. **What a person typed stays.** A quantity typed lower than the demand is no longer raised when another operation of
   the transfer is added or changed; the operation then says *Partially Available*. Sales, Purchase, Manufacturing and
   Repair call the same reservation.
3. **Deliveries follow a changed sales order**: more, less, 0, a new line, kits, before and after a part is delivered.
   No second delivery is made for the same goods.
4. **Validate** waits up to 7 seconds for the lot of a number typed a moment ago, and closes an older backorder
   question. *Create Backorder* answers in about 7 seconds and reserves the rest in the background, so a workflow that
   calls it must not expect the backorder to be reserved already.
5. **Every refusal and result of an Inventory button is a card on the screen**, also for the users of Manufacturing,
   Repair, Unbuild and POS who press these buttons.
6. **A workflow that creates an operation (Stock Moves) must write its Unit.** Without a Unit the goods are not reserved
   and Validate stops. In general, a record made by a workflow gets none of the form's defaults.
7. **New route *Replenish on Order (MTO)*** with one rule per warehouse. A delivery of such a product gets its own line
   on a vendor's RFQ, or its own production order, and waits for exactly these goods.
8. **The standard *Delete* is switched off** on 58 worksheets since 24 Dec. A detailed line has its own button *Delete Line*; the
   quantity of the operation follows.
9. 44 workflows and 14 fields are in the recycle bin since 25 Dec, see *Removed on 25 Dec*.
10. What each module should look at is in `CLAIMS.md` (25 Dec).
11. **The view *Stock* of the worksheet Stock must stay without a filter on the quantity** (26 Dec). The scan screen looks there for the line of a product
    that has nothing on hand; with a filter it would make a second line. The views to work with are *On Hand* and *Physical Inventory*.
12. Transfers has **two buttons named *Put In Pack***, each for its own records. The scan screen presses the one that fits the operation type (since
    26 Dec, 22:00).
13. **A sub-process that has something to tell the person** adds a record to the hidden worksheet *Screen Messages* (title, message, person). The workflow
    *Inventory - A message of a sub-process is shown on the screen* shows it as a card. Every module may use it.
14. **Own screens press buttons by their id.** Before you change the condition of a button, split it or replace it, look in `screens/*.jsx` for its id. The
    split of *Put In Pack* on 26 Dec broke the scan screen for half a day, and no failed run showed it.
15. **A package may only be in one place.** A workflow that writes *Destination Package* on a detailed line sends the whole package there, or leaves the field
    empty. *Validate* refuses the rest with a card, and with the first refusal nothing is posted.
16. **A list step that a code step reads needs a sort rule**, by creation time and Record ID, as soon as the code reads two or more of its columns. The reason and the
    workflows concerned are under *27 Dec, 11:30 to 14:45*.
17. **A deleted operation (Stock Moves) leaves the stock report by itself** at the next refresh. Still, cancel operations instead of deleting them: their history and their links are
    lost with them.
18. **The standard places of a warehouse can be renamed, so never look for *Stock*, *Input*, *Quality Control*, *Packing Zone* or *Output* by name.** Take the place from the operation type or the rule, or from the warehouse: it has the
    hidden relations *Location Stock*, *Input Location*, *Quality Control Location*, *Packing Location* and *Output Location*. The scrap place is the first made place of the type Inventory Loss. How to do it in a workflow: *27 Dec, 18:45 to 20:40*.
19. **Never hand a relation field to a code step, or into a text, when the related worksheet has a function as its title** (Stock Moves, Contacts, Product Variants, Order Lines and others; platform issue P84). The step works as long as the field is
    empty and fails as soon as it is filled, so a test with an empty field shows nothing. Take a look-up of the name, or a step that finds the related record. From a step that finds several records the relation arrives as a title and is fine.
20. **A new button is open to every role that can open the record, a new view and a new worksheet to none.** After a new button run `build/buttons.py roles "<Worksheet>"` and close it where what it opens may not be read.
21. **A new stored look-up is empty on the records that exist.** *Calibrate Data* fills it (list › select all › *More* › *Calibrate Data*; [help page](https://help.nocoly.com/worksheet/batch-refresh/)): no workflow starts, and 15,000 records took about two minutes. It
    is allowed once in two hours for each worksheet, so choose all fields in one go.
22. **Group a list only by a field that can never have more than 50 values.** HAP shows 50 groups and says nothing about the rest.
23. **When a workflow calls a sub-process for each record "one after the other", ask what has to wait for what.** Several such chains can run at the same time, and the caller waits for all of them. That is what made the long order faster.
24. **A button works off its records by warehouse only through a relation field.** *Validate* uses *Strict Serial Execution by Partition* with *Warehouse (Service)*. A look-up is accepted when it is saved, but then every press is refused. A transfer without a value has
    a queue of its own, so a workflow that makes transfers and never reserves them must write this field. A *Validate* that another workflow starts as a sub-process does not wait in the queue.
25. **A workflow that was started by a change of a transfer and makes another transfer does not start *Inventory - Initialize Transfer Draft*.** HAP starts a second workflow on the same worksheet only when fields are chosen in its trigger ([help page](https://help.nocoly.com/workflow/configuration/), *Trigger Other
    Workflows*). So the next steps after *Validate* get what they need from the step that makes them, and their queue from *Inventory Sub - one reservation of a transfer at a time*.
26. **A rule that hides or locks a field, or the tab it stands in, also takes it out of the windows of the buttons and out of the cells of the lists.** A required field is then not asked for, without a word. Where a window needs the field, put a read-only text with a fixed
    value into the window and let the rule ask whether this text is empty; the workflow of the button empties it (*Count*, *What Happens*). When a field should be gone from the page but stay open in some lists, take no rule: hide it in the views from which the page is opened, and set the view on every
    relation that opens such a record (*openview*), or the page opens without a view and shows everything. Who reads records through such a view gets the hidden fields empty.
27. **When a button has one run for all ticked rows, no step may read the ticked rows themselves above 100.** That holds for a code step, a condition (*is one of* their ids), *Get Single Data*, and an *Update Record* step on them: the run stops with "too many records", in the history only. Two things work: the
    step *Record count* of a list, and a sub-process for each ticked row. So: count first and put a gateway at 100. Above it let a small sub-process write the run's id into a hidden text field of each row, and find the rows by this text from then on. A step after a gateway cannot read a step inside one of its
    paths; *Update Parameters* carries the value over. The guard against a double click is built that way in *Apply All*: up to 100 rows it knows them by their ids, above 100 by their number. `build/bulk100.py` lists the buttons and the steps that stop.
28. **"Look whether it is there, then create it" is not safe when two runs can come at the same moment.** *Get Single Data* › *Query and update record* with *Use pre-update data* writes and reads in one step: write a key that belongs to this one posting and compare it with the value from before. In the app "test" 60 runs
    wrote the same key on one record at once, three times: each time exactly one of them was the first.
29. **A button that only shows something: set the fields of its window to read only** (*Read-only* in the button's settings). With *Editable* the window offers *Select Record* and *OK* to everybody who may press the button, also to a role that may only read the worksheet. Seen with *Inventory User* on *Warehouses › Routes*, 1 Jan; whether the save would have gone through was not tried.

### New since 22 Dec

**Transfers**
- Buttons *Split*, *Add to Batch*, *Return for Exchange*; *Scrap* opens a ready form; *Create Return* opens the return.
- *Product Availability* on the form of every open delivery and internal transfer: Available, Expected with its date, or
  Not Available. Read only, no workflow.
- Lists *Scraps*, *Next Transfers* and *Backorders*; an *Allocation* tab.
- A product added to a confirmed transfer is confirmed and reserved. The detailed lines follow a changed demand.
- Transfers with more than 100 lines; up to 200 lot or serial numbers per press (1,000 since 30 Dec).

**Batches and waves**
- *Merge*, *Check Availability*, *Unreserve*, *Put In Pack*, *Print Labels*, *Allocation* and *Assign All* for a whole batch.
- Validate as in Odoo: one question for all partly done transfers; a transfer without goods leaves the batch.
- Automatic batches and waves tested by contact, country, product, category and location.

**Stock and counts**
- *Counted* can be typed in the lists, on the form and on a new stock line. *User* says who counted, and is emptied when
  the count is applied or cleared.
- *Set to 0*, *Request a Count*, *Relocate*; *Revert Inventory Adjustment* on the detailed lines.

**Replenishment**
- *Replenish* on a product variant proposes the quantity and offers this product's vendors.
- Every reordering rule has its own line on the RFQ. A rule for a shelf sends its goods to that shelf. A rule without a
  route takes the product's route, then Buy, then Manufacture.
- Resupply between warehouses goes through *Inter-warehouse transit*, follows the steps of both warehouses, and keeps
  numbers, packages and the incoming date. (Until 23 Dec *Order* refused these routes, although this page called them
  tested.)

**Warehouses and settings**
- A new warehouse gets its operation types with Odoo's defaults, locations, routes, rules, barcodes and scan station in
  about 25 seconds. The barcodes and names follow a new short name; the rules follow a change of steps.
- *Archive* and *Unarchive* on 8 worksheets, with a refusal while open transfers or rules still need the record.

**Delivery methods**
- Country, state, ZIP, weight, volume and tags decide whether a method fits; *Add Shipping* says why not. *Real cost*
  works together with price rules and other currencies.

**Labels and prints**
- *Print Labels* opens the finished label file after about 3 seconds, for a transfer and for a batch.

**Scan screen**
- One station per warehouse; warehouse users can scan and count; new lot and serial numbers one after the other; another
  lot by scan; products that are not on the transfer, when the operation type allows it; the backorder question of a
  transfer and of a batch; usable on a phone without scrolling to the buttons.

**Screens**
- One blue main button; buttons that do nothing in a status are hidden; short "New ..." forms; newest records first;
  status colours; "New" removed from 36 selection lists where Odoo has none; list cards of 16 worksheets, two dashboards
  and two report pages laid out for a phone.

**Roles**
- *Inventory User* can scan and count, but not archive, set to 0, relocate or request a count. *Inventory Administrator*
  can do all of it.

### Speed now

From the click to the finished result, in seconds.

| Action | Seconds |
|---|---|
| Mark as To Do / Validate, one or a few products | 4–8 / 5–12 |
| Validate a batch of 2 | 12–18 |
| Create Backorder | 7–9 |
| Put In Pack / Split / Create Return | 2–3 / 8.5 / 1–3 |
| A changed order quantity reaches the delivery | 23–40 |
| Waiting deliveries take goods that arrived | 12–18 |
| Order a reordering rule | 2–4 |
| A sales order of 100 lines, from *Confirm* to reserved (30 Dec) | 220 |
| *Generate Serials / Lots* with 20 / 200 / 1,000 numbers (30 Dec) | 3 / 10 / 50 |
| *Validate* with 200 / 1,000 detailed lines (30 Dec) | 82 / 390–450 |
| *Choose Serial Numbers*, 60 / 1,000 (30 Dec) | 5 / 41 |
| *Print Labels* of 1,000 lots, to the file (30 Dec) | 26 |
| *Validate* on a batch of 101 deliveries / 300 receipts (30 Dec) | 175 / 492 |
| *Check Availability* on 60 operations of 3 products (30 Dec) | 166 |
| Scan a product / open a transfer by scan | 0.1–0.8 / 0.7–1.6 |
| Apply 1 count / 17 counts | 3 / 32 |
| Receipt / delivery of 120 serial numbers, Validate | 36 / 46 |

### Answers to `REQUESTS-2026-12-22.md` (branch `19.0`)

- **R3**, active variants only: the product field of all nine worksheets named there has the condition (read on 25 Dec).
- **R5**, the variant's Cost when no vendor price fits: *Order* does it; a dropship order line does it since 25 Dec.
- **R6**, rights of *Inventory User*: Delivery Methods, Delivery Price Rules and Vendor Pricelists are read only; Label
  Prints and Label Sheet Rows are full, because *Print Labels* works with them.

### Faults of ours that touched data, all repaired

- 23 Dec 11:06–18:43: putaway stopped with an error in 6 runs, until the App Owner's guard. Thank you.
- 23 Dec 23:08–23:17: a faulty version wrote a wrong *Forecasted* on 7 variants.
- 24 Dec 04:26–04:57: every new detailed line of the app was marked as added by hand and reserved a second time. 123
  marks were set back; no quantity had changed.
- 24 Dec 10:39–10:55: a faulty version of the workflow that brings an order line to its delivery was live. It changed
  nothing.
- 24 Dec 15:46–15:56: the Batch Transfer print had no company header.
- 25 Dec 00:00–07:20: 76 rows stood twice in the stock report, because two refreshes ran at the same moment. A refresh
  now takes its lines first, so this cannot happen again.
- Until 1 Jan 2027, 01:01: a stock line on which *Apply* was pressed about four seconds after it was added could be deleted
  (*1 Jan 2027* above). Seen once, in a test.
- The route *Stock Replenishment* lost its warehouses on 23 Dec. The earlier value is not known: App Owner, please look.

### Kept different on purpose

The short list. Item by item, with the reason for each: [`inventory-vs-odoo19/missing-and-different.md`](inventory-vs-odoo19/missing-and-different.md).

- A refusal is a card on the screen, not a dialog.
- *Archive* on a route takes all its rules along; Odoo leaves out those whose destination is archived. The steps before a delivery follow the route that was found for the step after them; Odoo looks in all routes of the order line again. (Several routes on one order line, and one
  transfer at each step for the lines that go the same way, are as in Odoo since 28 and 29 Dec.)
- When only part of what the route *Replenish on Order* ordered for a delivery has arrived, the rest of that delivery is served from the free stock. Goods assigned to it on a receipt
  are different: their rest waits for the backorder, and after *No Backorder* it is served from the stock (in Odoo it keeps waiting for the finished receipt).
- An RFQ that a rule makes for a delivery is dated from today, not from the day of the delivery (request to Purchase in `CLAIMS.md`).
- *Automatic No Step Added*: a second rule of this kind behind the first, or one that stands on a place above the destination, makes a normal transfer; putaway rules and storage capacities are not followed at the
  place it leads to; the operation shows the new place already while *Validate* asks about a backorder.
- The routes of a package type count for received goods, not for a sales order.
- *Push Applicability* is typed, not chosen in a condition builder.
- When only a part of a package goes, *Validate* takes the package off the line and asks for a second press. In Odoo a delivery stops with an error and the
  person takes the package off; a return leaves it off by itself. In a backorder the goods of such a line come without a package too.
- On the scan station a new, empty transfer takes a product first; after that packages and locations can be scanned. *Allow Extra Products* off refuses a product
  that is not on the transfer; more units of a planned product are still counted, and the line says "more than planned".
- *Put In Pack* on a batch does not ask for the package type. Without a chosen type a new package has none; Odoo takes the type of the packaging when there is
  exactly one. Packages on shelves below the destination are offered too.
- *Add Shipping* offers every delivery method and refuses the ones that do not fit; Odoo leaves them out of the list.
- Put In Pack does not ask for the destination when goods go to different places; it takes the first line's and says so.
- Labels and slips are Word files; PDF output is charged by the platform.
- After a changed demand a delivery is reserved again at once. A quantity typed above the demand is posted as typed.
- An order quantity below what was shipped was allowed, with a notice. When the app was read on 27 Dec at 23:19, a rule on *Order Lines* that refuses it stood there (*The quantity is not lowered below what was delivered*, with Odoo's words). Inventory has not tried it.
- A batch has one answer for all its partly done transfers, and posts the others when one is refused. Ticked transfers in the list ask one by one (29 Dec).
- A return starts with the whole quantity, and *Return All* leaves it as a draft.
- *Replenish on Order*: each delivery has its own RFQ line; when nothing can be ordered, the order says so and the goods
  come from stock; an RFQ stays when its order is cancelled (a to-do asks about it); components of production orders do not use it.
- Goods in transit between two warehouses keep their number and package. If the receipt was unreserved in between, it
  takes the oldest free ones.
- The Replenish dialog opens without a warehouse, and it has to be chosen.
- Product Availability on the form, and *Forecast* and *Availability* in the tables and lists, count a same-day arrival as on time.
- Scrap with *Should Replenish* orders through a reordering rule only. The weight of a transfer and of a batch leaves out the boxes.
- A suggested line in *Replenishment* is worked out when an operation starts to wait, when one is cancelled, and every morning at 05:10, not each time the
  list is opened. While a package is being packed its weight follows the lines at the moment of *Put In Pack*; a quantity changed by hand afterwards
  counts after *Validate*. A suggested line that was archived by hand and is unarchived stays as a rule with Min 0 and Max 0.
- Limits: 1,000 numbers per press, 1,000 lines per label print, 300 transfers per batch, 3,000 detailed lines per *Validate* (since 30 Dec).
- Small differences seen in the browser test (25 and 26 Dec): *Docks* of an operation type
  offers places of other warehouses too; the *Location* window of a lot also lists customers and vendors; the unit of an operation offers the
  product's unit and packagings, not those of vendor prices and bills of materials; a package's *Location* is read-only (*Relocate* moves its goods);
  *Picked* stays empty on operations that went out without it; a cancelled operation stays on the done transfer after *Create Backorder*;
  when *Picked* is taken off, wait five seconds before *Validate* (it says "Nothing to validate" and moves nothing; press again).

### Not built

The largest parts. All of it, with the part in which it is planned: [`inventory-vs-odoo19/missing-and-different.md`](inventory-vs-odoo19/missing-and-different.md).

- SMS on a done delivery. The five couriers and the customs papers are built and wait for an account ([`COURIERS-2026-12-31.md`](COURIERS-2026-12-31.md)).
- Quality checks, and the Barcode app's shared barcode database.
- Valuation of dropship moves (Invoicing).

### Not tested

- The delivery e-mail with the company switch on: it is an open task, see *Open task: switch on the delivery e-mail* below. One e-mail was sent in a test
  on 23 Dec, and one with the same words and slip on 25 Dec.
- The camera on a real phone, apart from two scans (a product and a package) with an Android phone in the HAP app. Everything else about the camera was tested in
  the Android emulator. An iPhone was not tried.

### Old ways still in use, left as they are (decided by Li Wei, 26 Dec 2026)

Two setups of ours work today, but the help pages rule them out. **They are not changed now, and nobody needs to ask again.** The rule:

- Everything new uses only what the help pages allow.
- An old one is replaced when it breaks, or when its workflow has to be changed for another reason.

**1. Messages on the screen that come after a sub-process or a delay: 41 steps in 25 workflows.** (Counted live on 26 Dec, 21:42. The number 32 in 19
workflows, given before, left out those that have such a step inside a branch before them.)

- *Why it is ruled out:* between the start of the workflow and an *Interface Push* step there must be no Approval, Fill in, Delay, Subprocess / PBP or
  Loop step, because they may make the workflow wait ([help page](https://help.nocoly.com/workflow/node-interface-push/), version of 19 Apr 2026).
- *State:* in the browser tests of 24 to 26 Dec every message that was called up came on the screen. Not each of the 41 was called up.
- *If HAP stops it one day:* the button still does its work; only the message, or the window that opens, is missing. For 37 of the 41 the same words
  are in the message inbox. The four without an inbox message are marked with (*).
- *The allowed way:* the workflow adds a record to the hidden worksheet *Screen Messages*; the workflow of that worksheet shows the message
  (point 13 under *What another builder needs to know*). In use since 26 Dec for three sub-processes. For a step that opens a record we know no other way yet.

| Worksheet | Workflow | Messages | Missing if it stops |
|---|---|---|---|
| Transfers | *Validate* `6ac5a9a7a7d67805999c1b2e` | 4 | Why a transfer is not validated; the question *Create Backorder / No Backorder* still stands on the record |
| Transfers | *Check Availability* `6ac5afa8f43c1c6efbf32dea` | 4 | What could not be reserved |
| Transfers | *Create Return* `6ac62016c95312eaa177115e` | 2 | The new return does not open by itself; "nothing to return" |
| Transfers | *Put In Pack* `6ac62743c95312eaa177af95` | 1 | Why it was not packed |
| Transfers | *Mark as To Do* `6ac628e0a7d6780599a532b3` | 1 | That stock was not reserved |
| Transfers | *Allocation* `6b253955f628c04aa3d0c573` | 1 (*) | What was found; the table itself is still filled |
| Transfers | *Print Labels* `6b29369bbecccd95cfed8909` | 1 (*) | The labels do not open by themselves; they stand in *Label Prints* |
| Transfers | *Split Transfer* `6b2bc838ffa867db914fdcc3` | 2 | Number of the new transfer |
| Transfers | *Add to Batch* `6b2bc94fbecccd95cf8288fe` | 1 | Which batch it is in |
| Transfers | *Return for Exchange* `6b2bcbafbecccd95cf86692c` | 1 | Number of the exchange |
| Batch Transfers | *Validate* `6ac5be39c95312eaa172305b` | 4, one of them (*) | Why a batch is not finished; (*) which transfers left the batch |
| Batch Transfers | *Confirm* `6ac61dd2f43c1c6efbfbc366` | 1 | Why it was not confirmed |
| Batch Transfers | *Put a Batch in one Package* `6b2beddff628c04aa3c4581e` | 1 | The answer |
| Batch Transfers | *Print Labels of a Batch* `6b2c0899e4b29d3f7dc7e1eb` | 1 (*) | As *Print Labels* |
| Batch Transfers | *Allocation of a Batch* `6b2c091cf628c04aa3cd1fd0` | 1 | The answer |
| Scrap | *Validate Scrap (Native)* `6ac5b702acc2cad9b03635ca`, *Continue Scrap* `6ac632e15fa8a0f29682e66f` | 1 each | Why it was not scrapped |
| Stock | *Apply* `6ac5b679acc2cad9b03625ab` | 3 | Why a count was not applied |
| Stock | *Apply All* `6ac5b6cec95312eaa1719439` | 2 | The same for many counts |
| Stock | *Relocate* `6b2bc3cffde3866cd887d9d1` | 1 | Why it was not moved |
| Moves History | *Revert Inventory Adjustment* `6b2bc0fffde3866cd880816b` | 1 | Why it was not reverted |
| Reordering Rules | *Automate* `6ac63376f43c1c6efbfca078` | 1 | What was ordered |
| Reordering Rules | *Order To Max* `6b2a26eaffa867db912e50f5` | 2 | The same |
| Reordering Rules | *Order the rules chosen* `6b2ae464ffa867db91c78d4e` | 2 | The same |
| Product Variants | *Replenish a product* `6b2bcd97f628c04aa3ab1f55` | 1 | The same |

**2. Four sub-process steps of ours that call the workflow of a button.**

- *Why it is ruled out:* a *Subprocess* step may only call workflows of the type Subprocess, not those started by a button, a worksheet, a date, a
  schedule or a webhook ([help page](https://help.nocoly.com/workflow/node-subflow/), version of 15 Sep 2026).
- *State:* their last runs (26 Dec, until 21:43) all ended without an error. The called workflows have no start condition. **Do not give
  them one:** then the caller would wait for ever, without an error.
- *The allowed way:* put the shared steps into a sub-process and let the button's workflow and the other one both call it.

| Our workflow | Step | Calls | If HAP stops it |
|---|---|---|---|
| *Put In Pack, the package type is asked first* `6b2efc8bfde3866cd8fdb9c0` | `6b2efc8ef628c04aa32e6fed` | *Put In Pack* `6ac62743c95312eaa177af95` | On operation types with *Set Package Type*, nothing is packed, not from the scan screen either. Until it is repaired: take the tick off, then *Put In Pack* packs at once |
| *A reordering rule with no route takes its product's route* `6b283752becccd95cfd2b1ac` | `6b2e4ca2ffa867db9186f801` | *Refresh Replenishment* `6ac5bab8f43c1c6efbf466d8` | The rule gets its route, but *To Order* stays old until *Refresh Replenishment* is pressed on the rule |
| *A cancelled operation works out its suggested line again* `6b2f49f1ffa867db91a0fdb5` | `6b2f49f5ffa867db91a11c18` | the same | A suggested line keeps its old quantity |
| *Suggest what is missing at a replenishment location* `6b2f470ffde3866cd8014545` | `6b2f475ff628c04aa33255bb` | the same | A suggested line is made without a quantity |

The daily run of the reordering rules at 05:30 (`6afc01e0189060084722438b`) calls *Order* and *Refresh Replenishment* in the same way, so it would stop
too. Older steps of this kind, in the workflows of all three of us, are listed in the row for *Everyone* in `CLAIMS.md` (26 Dec).

### Open task: switch on the delivery e-mail (*Email Confirmation*)

**Built and tried, and switched off on purpose for now. It has to be switched on later** (Li Wei, 26 Dec 2026). There is no date yet. Until then: do not tick it, and
send no test e-mail.

| | |
|---|---|
| Where | *Contacts › Companies ›* the company *›* section *Inventory › Email Confirmation*, then *Save*. One tick for the whole company. The workflow *Inventory - A delivery that is done is emailed to the customer* `6b2b7bacf628c04aa3531394` is on already; this tick is its only switch |
| Who decides | Li Wei (Module Owner, Inventory). The App Owner (cas) is told first: *Companies* and the workflow are cas's |
| When an e-mail goes out | Each time a transfer becomes *Done*, if its operation type is a *Delivery*, it has a *Contact*, and the company of its operation type has the tick. The workflow waits 15 seconds, then sends. One e-mail for each transfer: an order delivered in two parts gets two. A delivery made by the till counts too when it has a contact (the 40 newest of 26 Dec had none). Goods sent back to a vendor count when they go out with a *Delivery* type, so the vendor gets the e-mail then |
| When none goes out | Receipts (also what a customer sends back), internal transfers (also pick and pack before a delivery), dropship, manufacturing, repair; a delivery without a contact; no address found |
| To whom | The *Email* of the transfer's *Contact*. If it is empty: the *Email* of the company this contact belongs to. If both are empty nobody gets one, and nobody is told |
| From whom | Shown as the company's name. HAP's own sender address, which cannot be changed. An answer goes to the *Responsible* of the transfer, or else to the company's *Email* |
| Attached | The *Delivery Slip* of this transfer, as PDF. In the text: the tracking reference and link, when there are any |
| Cost | USD 0.002 for the e-mail + USD 0.03 for the PDF = **about USD 0.032 for each delivery**, about USD 3.20 for 100. Taken from the organisation's credit ([price page](https://help.nocoly.com/purchase/billing-items/), version of 25 Aug 2026) |
| To switch it off again | Take the tick off. What was sent cannot be taken back |

**Check before it is switched on**

1. Nobody tests deliveries in EMS any more. On 25 and 26 Dec about 315 deliveries were done in 38 hours of testing; each one with a contact would have sent an
   e-mail.
2. The addresses in *Contacts*. On 26 Dec 144 of 570 contacts had one, 59 of them not an example address, so they may reach real people. Empty or
   correct every address that must not get mail.
3. Read the price page again, and look whether the organisation has enough credit and enough workflow runs for the month.
4. The company record: name, *Email* (answers go there) and the slip's address and logo. Print one *Delivery Slip* and read it.
5. The workflow is still on, and nobody has changed its text since. The history shows no failed run.
6. HAP allows 10 e-mails an hour to one address. A customer with more deliveries in an hour may miss some.
7. The people who work with deliveries know that customers get an e-mail from now on.

**Test after it is switched on**, with a contact of our own whose address is ours, before real deliveries are done:

1. One delivery, *Validate*: one e-mail within a minute or two. Number, text, sender and PDF are right; an answer goes to the *Responsible*. Look in the
   spam folder too, with one Gmail and one Outlook address.
2. A contact without an address whose company has one: the e-mail goes to the company.
3. A contact without any address: no e-mail, and the run ends without an error.
4. A receipt, an internal transfer and goods sent back by a customer: no e-mail.
5. A delivery in two parts: two e-mails, each slip with its own quantities.
6. A delivery with a tracking reference: reference and link stand in the text.
7. The history of the workflow has no failed or stopped run, and *Billing* shows one e-mail and one PDF for each delivery.

If one of these is wrong, take the tick off first and look for the cause afterwards.

### Removed on 25 Dec

At the request of their owner, after a search through workflows, views, rules, buttons, prints, charts and pages; tested
again afterwards. Everything can be restored from the recycle bins for 60 days.

- **44 workflows**, all switched off or replaced: the old *Automatic Package Putaway* with its 16 *Putaway ID reader*
  flows, the old daily reservation, earlier versions of the forecast and wave steps, test flows, and the three that wrote
  the date labels ("Today", "In 2 days"); the scan screen now works them out itself.
- **14 hidden fields**: Activities › Calendar Event ID, Duration minute function, duration minutes; Activity Plan
  Launches › Created Count, Failed Count, Error Details; Label Prints › GS1 Code (Service); Putaway Rules › Store To
  Storage Category; Reordering Rules › Min minus Max, one of the two Product Template (Service); Stock Move Lines ›
  Priority of the Transfer (Service); Stock Moves › one of the two Final Location Category; Stock Rules › Route
  Warehouses; Transfer › Scheduled Date Label.
- **Kept:** fields that a button shows although they are hidden (Warehouses › Locations, Storage Categories › Locations,
  Scrap › Stock Move), the old workflow *Auto Update/Create Route* and four old print templates (*ZZ old - ...*).

### Platform limits we ran into

- A code step reads at most 100 records of a set; a write or delete step on a set takes at most 100 (by condition: 1,000, and the
  run still says done when there were more; corrected 26 Dec).
- A change of a record is dropped while a run of the same workflow still works on that record, also while that run only
  waits for a sub-process at its end. Switch *wait* off on a last step that nobody needs.
- Two runs over the same records write twice. Let each run mark its records first and then read them by the mark.
- A sub-process does not know who started its caller. A sub-process that is waited for and starts another workflow whose
  start condition is not met never answers.
- A comparison with an empty value stops the run. A step after a branch cannot read a step inside a branch.
- A workflow started by a change begins 5 to 6 seconds later and looks at its start condition only then; the workflow of a button begins at once.
  So both can work on a new record at the same moment: a search for "another one like this" has to leave out the record itself.
- *Query and update record* gives the record as it is after the change, unless it is set to give the data from before.
- A new rollup or stored lookup stays empty on old records until they are calculated again.
- A hidden field can be what a button shows: search the buttons before a field is removed.

## 22 Dec 2026: speed, and the remaining differences from Odoo 19

### What another builder needs to know

1. **Waiting transfers now reserve goods by themselves.** When a receipt, a return or an internal transfer is done, or
   a count finds more than before, the transfers waiting for those goods reserve them about 10–15 seconds later. The
   same happens for finished production (tested on 24 Dec). The order is: operations assigned to that receipt, urgent, scheduled date, oldest. A daily run
   at 06:00 looks at every waiting transfer once. Your module does not have to call a reservation after a receipt.
2. **What is reserved stays reserved.** Check Availability only looks for the part that is missing. Unreserve frees
   everything that is not picked.
3. **Quantities are posted as typed.** A quantity typed on a detailed line is what Validate posts. If some lines are
   ticked *Picked*, only those are posted and the rest goes to the backorder question.
4. **Hidden fields that end in "(Service)" are used by the workflows.** Please do not remove or rename them, also where
   they sit on Products, Product Variants, Product Categories, Purchase Orders, Purchase Order Lines and Contacts.
5. 24 workflows that nothing calls (the old package putaway with its 16 readers, the old daily reservation of one move,
   and similar) were switched off; since 25 Dec they are in the recycle bin.
6. Changes in other modules are listed as requests in `CLAIMS.md` (22 Dec).

### Speed

Seconds on test transfers in Kuantan and Shah Alam, measured from the click to the finished result.

| Action | Before | Now |
|---|---|---|
| Mark as To Do, one product | not measured | 3–6 |
| Mark as To Do, ten products | 21–41 | 7–10 |
| Validate, one product | not measured | 5–6 |
| Validate, ten products | 36–40 | 12–17 |
| Validate a Shah Alam receipt (putaway rules) | 87–114 | 6 |

### Reservation, picking and packing

- Two transfers confirmed at the same moment no longer keep the same goods: the first one keeps them, the other looks
  for other goods or waits. Goods counted away or taken by a forced transfer are replaced where there is other stock.
- Validate refuses goods that another transfer has already taken and says what to do (Check Availability).
- Operations in a packaging unit take whole packs where they fit. New on Product Categories: *Reserve Packagings*
  (only full packagings, or partial ones too, as in Odoo).
- Removal strategies FIFO, LIFO, FEFO, Closest Location and Least Packages tested again.
- Put In Pack: goods that go to different places are packed together and go to the first line's destination, with a
  message. New field *Package* beside *Package Type*: add goods to a package that is already there.
- Package numbers count per package type.

### Receipts

- Putaway of the whole transfer in one step: rules by product, category and package type; sub-locations (last used,
  closest); storage categories with limits by weight, product and package.
- Reception allocation as in Odoo: what arrives is shared over the waiting operations; *Assign* splits an operation
  when only a part arrives; new button *Unassign*; the allocation table is on receipts and internal transfers only.

### Vendors, replenishment and dates

- Vendor Pricelists got *Unit*, *Discount*, *Start Date* and *End Date*. The vendor and price are chosen as in Odoo:
  by quantity, dates, price and sequence, in the unit of the purchase line.
- Reordering Rules: *Deadline*, button *Order To Max*, and *Vendors of This Product* (price, minimum quantity, lead
  time). The daily run at 05:30 also refreshes rules with a manual trigger.
- Dates follow Odoo: a sales order's Delivery Date (or the product's lead time) and a purchase order's Expected Arrival
  set the Scheduled Date and Deadline of the transfer and its operations. A later change reaches the open transfers.

### Dispatch management (Odoo `stock_fleet`)

- Operation Types: *Dispatch Management* and *Docks*. It is on for the Receipts and Delivery types of Kuantan, Kuala
  Lumpur, Kuching and Shah Alam, and for those of a new warehouse.
- Batch Transfers: *Dock*, *Vehicle*, *Vehicle Category*, *Driver*, *End Date*, weight and volume with the used share
  of the vehicle's capacity. The goods of the batch go to, or leave from, the dock. A transfer that joins or leaves the
  batch follows.
- Views: Batches by Dock, Batches by Vehicle, Dock Dispatching (Gantt), Dispatch Calendar. The transfers of a batch are
  sorted by the customer's ZIP.

### Prints, labels and barcodes

- New or rebuilt prints: Picking Operations, Batch Transfer, Packages, Count Sheet, Reception Report Labels, Lot/Serial
  Label, Location Barcode, Operation Type Barcode. The Delivery Slip shows ordered and delivered quantities, the
  backorder, carrier, tracking, weight and the signature.
- All *Auto Print* options of an operation type now work on validation: delivery slip, return slip, reception report,
  reception report labels, packages, product labels, lot labels.
- Lot labels can carry a GS1 code (operation type option, off).
- Button *Sign* on deliveries: the signature prints on the slip.
- A new warehouse's operation types and locations get Odoo's default barcodes.

### Counts, reports and settings

- Companies › Inventory: annual count day and month, replenishment horizon, *Email Confirmation* (off).
- Every balance has a next count date, from the location's frequency or the company's annual day.
- *Email Confirmation* sends the customer the delivery slip when a delivery is done. It is built, tried on 23 Dec, and switched off on purpose for now. **To be
  switched on later:** what to check before and how to test is under *Open task: switch on the delivery e-mail* above.
- Inventory at Date and Forecast are brought up to date once an hour, and only for what changed (the pages still say every
  15 minutes). Both pages have a
  *Refresh* button.

### How it was tested

Through the API on test transfers, most of it several times, with the times recorded. The complete run and the look at
every changed screen were finished on 25 Dec, see the top of this page.

## 15–16 Dec 2026: summary

On 15–16 Dec 2026 the Inventory module was checked field by field against Odoo 19: each field was tested on test
transfers in Kuantan, and the stock was put back afterwards. Unused objects were removed, the faults found were fixed,
unused Odoo options got working functions, and a barcode scan screen like Odoo's Barcode app was added.

Built and tested end to end:
- receive, deliver, internal moves, returns with return reasons;
- partial validation with the backorder question, cancel;
- lots, serial numbers and expiry dates;
- packages (nested, unpack, whole-package moves);
- multi-step routes (push and pull rules, lead times, cancelling the next steps);
- reordering rules, including **Buy** (vendor RFQs, with Purchase);
- physical counts and scheduled counts;
- scrap (with re-ordering);
- batches and waves;
- putaway rules;
- reports (stock, moves, stock at a date, forecast, stock ledger);
- the delivery slip on validation;
- barcode scanning.

Field register: 496 fields, 164 of them with a recorded passing test. The others are mostly covered by the scenario
tests but were not recorded one by one.

## If you build another module, read this

1. **Removed** (all in recycle bins, restorable). Do not reference these names any more:
   - worksheets *Inventory Commands*, *Inventory Policies* and *Scan Requests*;
   - custom page *Barcode Scanner*;
   - workflow *Inventory - Scan Barcode*;
   - Transfer › *External Scanner*;
   - 90 hidden fields that nothing used (list at the end).
2. **Changed inside other modules.** Each one has a request in `CLAIMS.md`:
   - Purchase: see *Purchase* below;
   - Products: 5 new fields on the product's Inventory tab;
   - Roles: Inventory User and Inventory Administrator.
3. **Must stay** (the scan screen depends on them):
   - the hidden view *Barcode Data* on Stock Move Lines;
   - the *Barcode* worksheet and its *Scan Screen* field;
   - Stock Move Lines › *Scanned Quantity*, *Picked* and *Destination Scanned (Barcode)*.
4. **Claim Transfer before changing its fields.** Every field change rewrites Transfer's whole field set, so two
   builders changing Transfer fields at the same time lose each other's work. This happened on 14 Dec.

## Purchase (owner: see `MODULES.md`)

Changed on 15–16 Dec, with Li Wei's OK, so that purchase receipts behave as in Odoo 19 (`purchase_stock`):

| What | Where |
|---|---|
| The receipt is confirmed and reserved like a delivery: moves and receipt go to Waiting (moves get Reservation Date = now), then a new step "Reserve the receipt (as Sales does)" runs the reservation sub-process. The receipt now arrives Ready with its detailed lines, and putaway runs | flow *Inventory - Purchase Order creates Receipt* |
| The receipt is made on the order's new **Deliver To** (a receipt operation type). If Deliver To is empty, it uses Shah Alam: Receipts as before | same flow (a find step and a code step); new field Purchase Orders › *Deliver To* |
| Received = moves done into stock − moves done back to a vendor (Odoo `_prepare_qty_received`) | flow *Inventory - Received quantity to Purchase* |
| Confirm Order, Create Bill, Set to Draft and Cancel appear in every view; the order views hide the buttons that do not apply | Purchase Orders buttons and views |
| The Receipts table on the order shows Reference, Operation Type, Scheduled Date, Effective Date and Status (it showed "No visible fields") | Purchase Orders › Receipts |
| A backorder or a return keeps the purchase order and the order line | Inventory flows (Validate, create remaining moves, Create Return) |
| Two Transfer form rules: the purchase order link shows only when set, and is read-only (set by the order) | Transfer rules (Inventory) |
| Reordering rules on the Buy route create or fill the vendor's draft RFQ (one per vendor and Deliver To); each line links back through the new field Purchase Order Lines › *Reordering Rule*. Reordering Rules got *Vendor* and *Last Purchase Order* | flows *Inventory Reordering: Order* and *Inventory Reordering: Refresh Replenishment* (Inventory) |

Tested: two-part receipts with a backorder, returns, Received going up and down, a Buy rule filling an RFQ, and the
forecast counting a confirmed order's receipt once. The previous versions of the changed Purchase flows are kept in
their version history.

For the Purchase owner to review or fix (also in `CLAIMS.md`):
- where *Deliver To* sits on the order form, and its default (Odoo: the receipt type of the company's warehouse);
- whether *Reordering Rule* on order lines should be visible;
- **the open order does not refresh after Confirm Order.** The button writes a request and two background flows follow,
  so the user sees the old status until they reopen the order;
- the Purchase flows are named *Inventory - …*. They are Purchase's, so consider renaming them *Purchase - …*;
- (solved on 22 Dec) Validate on a Shah Alam receipt took about a minute because of the putaway step; now 6 seconds.

## Products (owner: see `MODULES.md`)

- New fields on the product's Inventory tab, for lot expiry dates (Odoo `product_expiry`):
  - Use Expiration Date;
  - Expiration Time, Best Before Time, Removal Time and Alert Time (days).
- A form rule shows the four day fields only when Use Expiration Date is ticked.
- A flow sets a new lot's dates from them.
- Please keep the fields, or move them in your layout as you prefer.

## Roles (App Administrator)

- Inventory User and Inventory Administrator now read all records of the new *Barcode* worksheet and its view.
- Inventory Administrator can also add, edit and delete stations.
- Both can read Stock Move Lines through the hidden view *Barcode Data*.
- Nothing else in the two roles changed (read back, and checked in Role Debug).
- Note for every builder: a new worksheet or view starts closed for custom roles (see `TRAPS-HAP-CLI-0.9.md`).

## New in Inventory

**Barcode scan screen.**
- Where: worksheet *Barcode* (Inventory › Operations), one record per warehouse. Open a record to scan. Its field
  *Scan Screen* is a custom field: a React screen that reads and writes records directly, so a scan is saved at once.
  Validate, Put in Pack, Mark as To Do, Check Availability, the backorder choice and the batch Validate press the
  existing buttons, so all posting rules stay in the existing flows.
- What every operation type "Barcode App" option now does:
  - source location / lot scan required;
  - pack after each product or after a group;
  - destination after each product or after a group;
  - require destination / packing for all products;
  - allow extra products;
  - full picking validation;
  - show reserved lots;
  - move entire packages;
  - group batch lines;
  - package type barcodes.
- What can be scanned:
  - operation type barcodes (Odoo's default, warehouse code + IN / OUT / INT, e.g. KUAIN) start a new transfer;
  - a location barcode on the home screen starts an internal transfer from it;
  - GS1 labels give product, lot and quantity in one scan.
- Other behaviour:
  - another lot than the reserved one is taken when it is free there;
  - phone camera or a photo can be used instead of a scanner.
- The source code is `screens/barcode.scan-screen.jsx`, a copy of the live one.

**Functions for Odoo options that did nothing:**
- transfer Deadline and the late flag (the sales order's delivery date reaches its delivery);
- "Today / In 2 days" date labels;
- adding transfers to a batch;
- lot expiry dates from product settings;
- stock rules' Lead Time, Partner Address and Cancel Next Move;
- warehouses' Buy to Resupply and Resupply From (the orders of Resupply From work since 23 Dec);
- Allow Full Picking Validation;
- Set Package Type;
- a reordering rule's Warehouse sets its Location;
- scrap with Should Replenish.

**Fixes from the check:**
- Partial receipts and deliveries now go through the backorder question.
- Backorders keep shipping policy, priority, notes, owner and links.
- Serial receipts get one line per unit.
- Tracking refusals read as instructions.
- Counts date the location and plan the next count.
- Defaults are set for Priority and Shipping Policy.
- Detailed operations can be typed on the transfer form, also as new lines.

## Built between 16 and 21 Dec

What is still open is at the top of this page (25 Dec: *Kept different on purpose*, *Not built*, *Not tested*). Built and
tested between 16 and 21 Dec:
- re-tested: removal strategies, consignment (owner), storage capacity, product packagings, partly available POS deliveries;
- incoming date of stock and the Closest Location / Least Packages removal strategies;
- push rules chosen per move: Push Applicability, package type routes, product and category routes;
- automatic batches and waves (operation type settings); batches follow their transfers (cancelled, done);
- package type numbering (Sequence Prefix);
- delivery methods without a courier API: fixed or rule-based price, Add Shipping on orders, carrier, tracking link,
  shipping cost on validation, carrier passed to next steps;
- dropship: route, operation type, vendor price lists, RFQ from the sales order, dropship transfer, delivered and
  received quantities;
- reception allocation: Allocation / Assign / Assign All, reservation when the receipt is done, Show Allocation;
- label formats (21 Dec): Label Prints (Dymo, 2 x 7 / 4 x 7 with price, 4 x 12 with or without price, ZPL with or
  without price; lot labels one per lot or per unit), Print Labels on transfers, printing on validation in the
  operation type's format, package labels as PDF or ZPL.

## The 90 removed hidden fields

- Transfer: Product Availability (Service), Product Availability Status (Service), Picked, Delay Alert Date (Service),
  Picking Instructions (Service), Backorders, Transfered Packages.
- Batch Transfers: Estimated Shipping Weight (Service), Estimated Shipping Volume (Service), Active, Batch Compatibility
  Errors, Batch Pending Members, Batch Posted Members, Batch Member Count.
- Scrap: Responsible, Active, Description, Stock Moves.
- Stock: Incoming Date (Service), Cyclic Inventory Frequency (Service), Active, Description.
- Lots & Serial Numbers: On Hand Quantity (Service), Use Expiration Date (Service).
- Packages: Destination Package Name (Service), Shipping Weight, Valid SSCC (Service), Active, Description, Assigned
  Contained Packages, Contained Packages, Bulk Content.
- Warehouses: Sequence, Resupply Routes.
- Locations: Net Weight (Service), Forecast Weight (Service), Is Empty (Service), Child Locations, Incoming Move Lines,
  Outgoing Move Lines.
- Operation Types: Sequence.
- Package Types: Sequence, Length Unit Label (Service), Weight Unit Label (Service), Description.
- Storage Categories: Description.
- Scrap Reasons: Active, Description.
- Return Reasons: Description, Attachment.
- Routes: Description, Product Categories, Products, Supplied Warehouse, Supplying Warehouse.
- Reordering Rules: Horizon Days (App Scope Service), Deadline (Service), Lead Horizon Date (Service), Lead Time Days
  (Service), Days To Order (Service), Description.
- Putaway Rules: Description.
- Stock Moves: Sequence, Manual Description, Propagate Cancellation, Delay Alert Date (Service), Added After
  Confirmation (Service), Forecast Availability (Service), Forecast Expected Date (Service), Packaging Quantity
  (Service), Valuation run, Following Moves, Stock References, Returned Move.
- Stock Move Lines: Scheduled Date (Service), Stock Move Reference (Service), Source Document (Service), Picking
  Description (Service), Active, Consumed Move Lines, Produced Move Lines.
- Stock Rules: Destination Location from Rule, Description.
- Storage Capacity Lines: Description.
- Package History: Origin Container Name Snapshot, Destination Container Name Snapshot, Outermost Destination Container.
- Stock References: Active, Description.
- Scan Requests (sheet since removed): Retry Attempt.
