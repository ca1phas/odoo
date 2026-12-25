# EMS user-flow test, 24–25 December 2026

**中文摘要。** 我们像真的用户一样，在浏览器里把 EMS 的 11 个模块从头到尾做了一遍：191 个流程、1,730 步。
53 个流程完全没问题，59 个做得完但有不足，79 个有 bug。一共找到 128 个 bug 和 110 处缺少的功能，每一个都由另一个测试员重做过一次。
中文结果页面在 [`artifacts/ems-user-flow-test/index.html`](artifacts/ems-user-flow-test/index.html)：请先下载这个文件，再双击打开（GitHub 上直接点开只会看到代码）。页面可以按模块、负责人和结果筛选。
接下来先修好全部 bug，再补上缺少的功能；进度写在本文件最后的清单里。

**In short.** 191 real jobs in 11 modules were done from start to end in the browser, the way a user does them.
53 work, 59 can be finished but something is missing or needs a way round, 79 have an error in at least one step.
That gave 128 bugs and 110 missing features. A second tester repeated every one of them. Colleagues had already
repaired 5 of them by the morning of 25 December.

## Where to look

| You want | Open |
|---|---|
| The result with filters, every step, and how to see each fault again (Chinese; the steps are in English) | [`artifacts/ems-user-flow-test/index.html`](artifacts/ems-user-flow-test/index.html). Download the file and open it: GitHub only shows its code |
| The same as data | [`artifacts/ems-user-flow-test/data.json`](artifacts/ems-user-flow-test/data.json). After a change run `python3 build.py` in that folder |
| A short list per module, with the state of each repair | *The list*, at the end of this file |

Every finding on the page says what happens, what should happen, who is hurt by it, how to see it again, the cause,
and the workflow, field or view it sits in, with ids.

## The result

EMS was split the way business software is usually sold. 204 worksheets and 25 pages were given to a module; five
trial worksheets and one trial page were left out.

| Module | Jobs | Works | Partly | Has a bug | Bugs | Missing features |
|---|--:|--:|--:|--:|--:|--:|
| CRM | 14 | 0 | 8 | 6 | 17 | 15 |
| Sales | 17 | 6 | 7 | 4 | 10 | 6 |
| Point of Sale | 17 | 4 | 7 | 6 | 13 | 10 |
| Purchase | 14 | 7 | 3 | 4 | 7 | 11 |
| Inventory (WMS) | 24 | 2 | 6 | 16 | 23 | 11 |
| Manufacturing (MRP) | 16 | 4 | 6 | 6 | 10 | 13 |
| Service and assets: repair, maintenance, fleet | 18 | 8 | 5 | 5 | 6 | 5 |
| Finance and accounting | 22 | 9 | 3 | 10 | 13 | 5 |
| Human resources | 18 | 8 | 1 | 9 | 10 | 4 |
| Projects and timesheets | 15 | 1 | 5 | 9 | 13 | 11 |
| Master data and platform | 16 | 4 | 8 | 4 | 6 | 19 |
| **All** | **191** | **53** | **59** | **79** | **128** | **110** |

- **Works:** every step was right, with no way round and no failed run.
- **Partly:** the job can be finished, but something is missing, needs a way round, or could not be tested here.
- **Has a bug:** a step gave a wrong result, an error or a failed run, or could not be done.

## The worst ones

**Money and tax**
- FINB-B3: the tax chosen on a new invoice or bill line is replaced by the product's tax after saving.
- FIN-B11, FINB-B2: SST booked from a bank line is not on the SST return. December showed 40.86 too little.
- SALES-B2: a discount typed on a new order line is 0 again about three seconds after saving.
- POS-B13: the payment of a paid till order can be deleted, and the order still says Paid.
- POS-B7: the first cash float of a till is booked as a gain.
- PRJ-B14, PRJ-B20: billed hours can be deleted; hours on a task made with *Create Task* are not billed.

**Goods**
- SALES-B8: goods of an order line that was set to 0 are still delivered.
- WMS-B10, WMS-B11: expired goods are reserved, even first; a serial number that has left can be delivered again.
- WMSB-B8: a receipt can take the wrong reordering rule and cut the link of another customer's delivery.
- WMSB-B9: in a warehouse with two receipt steps, customer returns stay at Input.
- PURCHASE-B5: a new price on a confirmed purchase order makes a receipt nobody expects.
- MRP-B17: an order for a variant takes the general recipe, not its own.
- MASTER-B8: a copied product has no variant, so it can never be sold.

**People**
- HR-B9: after a raise the contract dates, contract type, salary structure and working hours are empty.
- HR-B7: claims in the ready-made categories, such as Meals, cannot be booked.

## Whose part it is

The name says in whose workflow, field or page the cause sits. It does not say who has to repair it. A finding with
several names is counted once, under the first.

| Cause sits with | Bugs | Missing features |
|---|--:|--:|
| Travis | 40 | 41 |
| Casimir | 47 | 37 |
| Teh Li Wei | 31 | 14 |
| the platform (HAP itself) | 3 | 1 |
| not found out | 4 | 15 |
| **All still open on the morning of 25 December** | **125** | **108** |

## What happens now

On 25 December Travis decided: **repair all the bugs first, then build all the missing features, whoever's part it is in.**

- One object is changed at a time. It is read live first, backed up, changed as little as possible, published, read
  back and tested in the browser with the steps that showed the fault.
- Nothing is deleted. What is no longer needed is switched off or renamed `ZZ obsolete – …`.
- Colleagues build in EMS at the same time. If you are about to change something that is on the list, look at its
  state in the list first. If an object was changed by a colleague in the last half hour, the repair waits.

## Please leave these alone for now

- **Do not validate the receipt UWY/IN/03195** (test purchase order P00309). Through fault WMSB-B8 it carries
  Casimir's reordering rule REO/00135, and validating it could cut the link of Casimir's own order.
- Records named `TEST UAT …` belong to this test. The repairs use them again.
- The warehouses *TEST UAT WMS*, *TEST UAT WMS Branch* and *TEST UAT WMS Recheck B*, the till *TEST UAT POS* and their
  set-up are still in use.

Three entries stand in real journals: PBNK1/2026/00055 was made by mistake and is cancelled; MISC/2026/00013 and
MISC/2026/00014 cancel each other out.

## How it was tested

- Eleven sets of flows were written from the live app and Odoo's own behaviour, one set per module: ordinary days,
  exceptions, corrections and refusals.
- Every step was done in a real browser, then read back from the app, and the run history of the workflows was read
  after every flow. A failed run shows nothing on the screen.
- Between 17:05 on 24 December and 05:07 on 25 December the app had 33 failed runs. Twelve came from this test and are
  explained by the findings. Most of the others are on colleagues' own test records and were not looked into.
- Colleagues changed 68 workflows and added 10 that night, so a finding shows the app as it was at the time written there.

**Not tested:** e-mails and reminders, sending to MyInvois, Stripe, invoices from till orders, switching to another role
(the rights were only read), schedules started by hand, company settings such as the approval limit and the lock
dates, and importing other people's data. They reach people outside, or they change the app for everybody.

## The list

B is a bug, G a missing feature. *Job* is the flow on the page where it was seen.

### CRM

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| CRM-B1 | A plan step refused for a missing person cannot be put right | Travis, the platform (HAP itself) | CRM-02 | open |
| CRM-B2 | Negative days and months are accepted | Teh Li Wei | CRM-01 | open |
| CRM-B3 | Sum of Orders includes the tax | Casimir | CRM-03 | open |
| CRM-B4 | The planned activities of a deleted opportunity stay in My Activities | Teh Li Wei | CRM-06 | open |
| CRM-B5 | A stage of the old team stays when the opportunity moves to another team | Teh Li Wei | CRM-08 | open |
| CRM-B6 | The summary, days and note of an activity type are not filled in | Teh Li Wei | CRM-09 | open |
| CRM-B7 | The next activity of a type is never planned | Teh Li Wei | CRM-09 | open |
| CRM-B8 | The calendar event does not follow a meeting that is moved or cancelled | Teh Li Wei | CRM-10 | open |
| CRM-B9 | Reschedule opens an empty window for a meeting | Teh Li Wei | CRM-10 | open |
| CRM-B10 | A whole-day meeting stands in the calendar for one hour | Teh Li Wei, the platform (HAP itself) | CRM-10 | open |
| CRM-B11 | Two steps of a plan with the same summary get each other's date and note | Teh Li Wei | CRM-11 | open |
| CRM-B12 | One month after 31 January becomes 3 March | Teh Li Wei | CRM-11 | open |
| CRM-B13 | A plan can be started without saying what it is for | not found out | CRM-11 | open |
| CRM-B14 | The reminder of a planned activity comes at 23:45 the night before | Teh Li Wei | CRM-11 | open |
| CRM-B15 | An opportunity added with + under a month on Forecast does not land in that month | Casimir | CRM-13 | open |
| CRM-B16 | The retired Quotation button is still on every Forecast card and makes quotations without an opportunity | Travis | CRM-13 | open |
| CRM-B17 | The team filter of All Opportunities only works at the second press on Query | the platform (HAP itself) | CRM-14 | open |
| CRM-G1 | A stage, a source or an activity plan made by mistake can never be taken away | Travis, Teh Li Wei | CRM-01 | open |
| CRM-G2 | One person can be in two sales teams without a word | Teh Li Wei | CRM-01 | open |
| CRM-G3 | The note of a plan step has no place on the plan | Teh Li Wei | CRM-02 | open |
| CRM-G4 | A salesperson in no team leaves the opportunity without a sales team | Casimir | CRM-04 | open |
| CRM-G5 | A prospect's address, job position and website cannot be noted | Casimir, Teh Li Wei | CRM-05 | open |
| CRM-G6 | Similar Leads only finds the very same contact, and only on the newer record | Teh Li Wei | CRM-06 | open |
| CRM-G7 | Two opportunities cannot be merged | Travis | CRM-06 | open |
| CRM-G8 | All Opportunities shows lost deals like live ones | Teh Li Wei | CRM-07 | open |
| CRM-G9 | Mark Done does not ask for the outcome | Teh Li Wei | CRM-09 | open |
| CRM-G10 | The cards of the pipeline do not show what is planned or late | Travis, Teh Li Wei | CRM-09 | open |
| CRM-G11 | The months on Forecast run January to December without a year | Casimir | CRM-13 | open |
| CRM-G12 | The forecast shows no weighted amount | Casimir | CRM-13 | open |
| CRM-G13 | Opportunities without a closing date are missing from Forecast | Casimir | CRM-13 | open |
| CRM-G14 | The pipeline cannot be read by campaign, source, medium or team | Casimir | CRM-14 | open |
| CRM-G15 | The invoicing target of a sales team is not compared with anything | Casimir | CRM-14 | open |

### Sales

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| SALES-B1 | No contact or address can be saved under a company | Travis | SALES-01 | done by a colleague before the repairs began |
| SALES-B2 | A discount typed on a new order line is gone after saving | Casimir | SALES-06 | open |
| SALES-B3 | Hide Prices of a template does not reach the quotation | Travis | SALES-07 | open |
| SALES-B4 | Recreate of an order made from a template takes the template's lines, not the order's | Travis | SALES-07 | open |
| SALES-B5 | Recreate keeps the old date, expiration, customer reference and down payment lines | the platform (HAP itself) | SALES-07 | open |
| SALES-B6 | A new combo line is reported as not added although it is added | Casimir | SALES-08 | open |
| SALES-B7 | Changing the choice in a combo leaves two failed runs each time | Casimir | SALES-08 | open |
| SALES-B8 | Goods of an order line set to 0 are still sent with the delivery | Teh Li Wei | SALES-10 | open |
| SALES-B9 | The Deadline of a delivery keeps the date of a cancelled operation | Teh Li Wei | SALES-10 | open |
| SALESB-B1 | Invoices credited in full are still counted as overdue | Casimir | SALES-17 | open |
| SALES-G1 | The salesperson is not told when a delivery is closed short | Teh Li Wei | SALES-04 | open |
| SALES-G2 | An order whose delivery was closed short never reads Fully Invoiced | Casimir | SALES-04 | open |
| SALES-G3 | A quotation line says Not Enough Stock but not how many there are | Casimir | SALES-04 | open |
| SALES-G4 | An optional extra cannot be marked on a quotation | Travis | SALES-07 | open |
| SALES-G5 | A delivery charge cannot be taken off a confirmed order | not found out | SALES-09 | open |
| SALESB-G1 | The route cannot be chosen on a sales order line | Teh Li Wei | SALES-16 | open |

### Point of Sale

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| POS-B1 | A new cash journal cannot take the company loss account | Casimir | POS-01 | open |
| POS-B4 | A shop takes any price list as its default, foreign currency too | Travis | POS-02 | open |
| POS-B6 | After Cancel Session the till card still says Open Session | Casimir | POS-03 | open |
| POS-B7 | The first float of a shop is booked as a gain | Casimir | POS-03 | open |
| POS-B10 | Return Mode of a preset does nothing on the till | Travis | POS-11 | open |
| POS-B11 | Goods without a receipt and exchanges cannot be paid at the till | Travis | POS-11 | open |
| POS-B12 | A card payment corrected to cash stays in the card count | Casimir | POS-12 | open |
| POS-B13 | The payment of a paid order can be deleted | Casimir | POS-12 | open |
| POS-B16 | The till still books cash moves while the closing waits for the manager | Travis, Casimir | POS-14 | open |
| POS-B17 | A card difference is taken off the customers' account, not off the bank | Casimir | POS-14 | open |
| POS-B18 | The tab that opens first offers other products and prices than the till | Travis | POS-15 | open |
| POS-B19 | The Point of Sale tab does not round cash to 5 sen | Travis | POS-15 | open |
| POS-B20 | After Park the next order keeps the customer and his price list | Travis | POS-15 | open |
| POS-B2 | Two cash methods may share one cash journal | Casimir | POS-01 | open |
| POS-B3 | A till without a name can be made | Travis | POS-01 | open |
| POS-B5 | Open Session is still offered while a session is open | Travis | POS-03 | open |
| POS-B8 | The till does not know the barcodes of packs | Travis | POS-05 | open |
| POS-B9 | A preset with orders by time never asks for the time | Travis | POS-06 | open |
| POS-B14 | A typed till order fills neither price nor tax of a product | Casimir | POS-12 | open |
| POS-B15 | A payment cannot be matched with a till sale on account | Casimir | POS-09 | open |
| POS-B21 | An unfinished tab stands on the till page | Travis | POS-15 | open |
| POS-B22 | Active Sessions, Session Reconciliation and Cashier Orders are not filtered | Travis | POS-16 | open |
| POS-B23 | Consolidate Orders opens with empty dates on a new shop | Casimir | POS-17 | open |

### Purchase

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| PURCHASE-B3 | The request prints our own product name above the vendor’s | Casimir | PUR-02 | open |
| PURCHASE-B5 | A new price on a confirmed order makes a receipt for goods nobody expects | Casimir | PUR-04 | open |
| PURCHASE-B6 | A bill for two orders is counted wholly on the first order chosen | Casimir | PUR-10 | open |
| PURCHASE-B11 | A reversed bill's credit note and new draft do not name the purchase order | Casimir | PUR-12 | open |
| PURCHASE-B15 | An order has one expected date, so goods that are due later count as late | Travis | PUR-14 | open |
| PURCHASE-B16 | The vendor's on-time rate is an average of lines, not of quantities | Travis | PUR-14 | open |
| PURCHASE-B17 | The filters Status and Billing Status above Requests for Quotation are empty | Travis | PUR-14 | open |
| PURCHASE-B1 | Receiving the goods does not acknowledge the order | Casimir | PUR-02 | open |
| PURCHASE-B2 | A printed request is not marked as sent | Casimir | PUR-02 | open |
| PURCHASE-B4 | A buyer cannot reach the price comparison | Casimir | PUR-03 | open |
| PURCHASE-B7 | The matching page leaves out ordered goods that have not come yet | Casimir | PUR-10 | open |
| PURCHASE-B8 | Several orders cannot be put on one bill | Travis | PUR-10 | open |
| PURCHASE-B9 | A posted bill is listed as not matched but cannot be matched | Casimir | PUR-10 | open |
| PURCHASE-B10 | A vendor's deposit cannot be put on the order | Casimir | PUR-10 | open |
| PURCHASE-B12 | A vendor's own credit note cannot be matched with the order | Casimir | PUR-12 | open |
| PURCHASE-B13 | A buyer cannot choose Dropship on a purchase order | not found out | PUR-13 | open |
| PURCHASE-B14 | The Incoterm Location does not reach the vendor's bill | not found out | PUR-13 | open |
| PURCHASE-B18 | The buyer does not see the vendor's on-time rate where the vendor is chosen | Travis | PUR-14 | open |

### Inventory (WMS)

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| WMS-B1 | A storage category accepts the same product or package type twice | Travis | WMS-01 | open |
| WMS-B3 | The weight of a line in Cartons counts the cartons as single pieces | Travis | WMS-02 | open |
| WMS-B6 | A detailed line set to 0 keeps its goods reserved | Teh Li Wei | WMS-07 | open |
| WMS-B7 | Put In Pack does not look at Picked: everything goes into one box | Teh Li Wei | WMS-08 | open |
| WMS-B9 | The same lot number can be made twice for one product | Travis | WMS-09 | repaired by hong (Travis) 25 Dec 12:36; tested again in the browser by Teh Li Wei 25 Dec 14:32: refused for the same product, accepted for another |
| WMS-B10 | Expired goods are reserved for deliveries, and even first | Teh Li Wei | WMS-09 | open |
| WMS-B11 | A serial number that is already delivered can be delivered again | Teh Li Wei | WMS-10 | open |
| WMSB-B1 | A serial number can be counted as 2 pieces | Teh Li Wei | WMS-11 | open |
| WMSB-B2 | A reordering rule for a shelf finds no route by itself, so nothing is ordered | Travis | WMS-13 | open |
| WMSB-B3 | After a warehouse gets another short name, rules for its shelves can no longer order | Travis, Teh Li Wei | WMS-13 | open |
| WMSB-B4 | In a warehouse that receives in two steps the goods of a shelf rule are not put on the shelf, and the rule orders them again | Teh Li Wei | WMS-13 | open |
| WMSB-B5 | Two reordering rules for the same product and place are accepted | Teh Li Wei | WMS-13 | open |
| WMSB-B6 | Goods on the road between two warehouses drop out of the product's Total Value | Casimir | WMS-14 | open |
| WMSB-B7 | A next-step transfer can be Ready with nothing reserved, so Validate is refused | Teh Li Wei | WMS-14 | open |
| WMSB-B8 | A receipt of a hand-typed purchase takes over the newest reordering rule of the app and unlinks another customer's delivery | Travis, Teh Li Wei | WMS-15 | open |
| WMSB-B9 | Goods a customer returns stop at Input: no transfer brings them to the shelf | Teh Li Wei | WMS-16 | open |
| WMSB-B10 | Lines and transfers chosen on a saved batch are lost at Save, so no wave can be made by hand | Teh Li Wei | WMS-18 | open |
| WMSC-B1 | A scrap with Should Replenish orders nothing when there is no reordering rule for that product at that exact place | Teh Li Wei | WMS-12 | open |
| WMSC-B2 | A transfer scanned in part and validated on its form is posted in full, without a question | Teh Li Wei | WMS-22 | open |
| WMSD-B1 | Goods that belong to somebody else are counted in the product's Total Value | Casimir | WMS-20 | open |
| WMSD-B2 | The value of the stock is a few sen off, because it is worked out from a rounded cost | Casimir | WMS-20 | open |
| WMSD-B3 | Allocation does not put an urgent delivery first | Teh Li Wei | WMS-19 | repaired by Teh Li Wei, seen working in the browser 25 Dec 14:11 |
| WMSD-B4 | Allocation of a batch counts only one of its receipts | Teh Li Wei | WMS-19 | repaired by Teh Li Wei, seen working in the browser 25 Dec 14:16 |
| WMS-B2 | After a warehouse gets another short name its operation types kept the old barcodes (repaired at 20:36, seen working) | Teh Li Wei | WMS-01 | done by a colleague before the repairs began |
| WMS-B4 | The reason for a relocation is not shown in Moves History | Teh Li Wei | WMS-06 | built by Teh Li Wei, seen working in the browser 25 Dec 14:22 |
| WMS-B5 | A line in Detailed Operations of an open transfer cannot be deleted | Travis | WMS-07 | open |
| WMS-B8 | Create New Lots/Serial Numbers switched off does not stop new lots on a receipt | Teh Li Wei | WMS-09 | open |
| WMSB-G1 | A count below zero is accepted | Teh Li Wei | WMS-11 | done by a colleague before the repairs began |
| WMSB-G2 | The advice for a product without a vendor is wrong | Teh Li Wei | WMS-15 | repaired by Teh Li Wei, seen working in the browser 25 Dec 14:36 |
| WMSB-G3 | A finished batch still says that nothing has been moved | Teh Li Wei | WMS-17 | repaired by Teh Li Wei, seen working in the browser 25 Dec 14:20 |
| WMSC-G1 | Scrap on a done receipt proposes the warehouse stock, not the shelf where the goods are | not found out | WMS-12 | repaired by Teh Li Wei, tested again in the browser 25 Dec 14:50 |
| WMSC-G2 | No way from a product to its stock lines, movements, reordering rules or forecast | not found out | WMS-23 | built by Teh Li Wei, seen working in the browser 25 Dec 14:45 |
| WMSC-G3 | Inventory at Date and Forecast say they are updated every 15 minutes, but it happens once an hour | Teh Li Wei | WMS-23 | repaired before the claim, seen in the browser 25 Dec 14:27: both pages say 'updated every hour' |
| WMSD-G1 | The tick Landed Costs is not shown on the lines of a vendor bill | Casimir | WMS-21 | open |

### Manufacturing (MRP)

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| MRP-B4 | An order finished in parts books too few work minutes | Travis | MRP-06 | open |
| MRP-B11 | A sales order does not list the manufacturing orders made for it | Teh Li Wei | MRP-10 | open |
| MRP-B12 | After a cancelled sales order the notice names only the last manufacturing order | Teh Li Wei | MRP-10 | open |
| MRP-B15 | Validate on a draft return with a line set to 0 fails and says nothing | Teh Li Wei | MRP-11 | open |
| MRP-B17 | An order for a variant does not take the recipe of that variant | Travis | MRP-12 | open |
| MRP-B18 | The recipe of another variant is offered and accepted | Travis | MRP-12 | open |
| MRP-B20 | A serial number that is already in stock can be made again | Teh Li Wei | MRP-13 | open |
| MRP-B21 | Taking a product with lots apart takes any lot, not the one of the order | Casimir | MRP-13 | open |
| MRP-B22 | After an unbuild, parts with lots stay out of stock although the unbuild order says Done | Casimir | MRP-13 | open |
| MRPB-B1 | A work order moved to another work center keeps the old expected minutes | Travis | MRP-14 | open |
| MRP-B1 | A recipe line can only use the unit the part is kept in | Travis | MRP-02 | not counted: a written decision |
| MRP-B2 | Two bills may need each other | Travis | MRP-03 | open |
| MRP-B3 | Every work order starts as Ready, none waits for the one before | Travis | MRP-04 | open |
| MRP-B5 | No warning when an order used other parts than the recipe | Travis | MRP-07 | not counted: a written decision |
| MRP-B6 | A spoiled part cannot be scrapped from the order | Travis | MRP-07 | not counted: a written decision |
| MRP-B7 | By-products cannot be seen or changed before the order is done | Travis | MRP-07 | open |
| MRP-B8 | A manufacturing order cannot be duplicated | Travis | MRP-08 | open |
| MRP-B9 | A manufacturing order does not show its unbuild orders | Travis | MRP-09 | open |
| MRP-B10 | Unbuild without an order: unit and locations are not filled in | Travis | MRP-09 | open |
| MRP-B13 | A set shows 0 on hand although its parts are in stock | Casimir | MRP-11 | open |
| MRP-B14 | A set inside a recipe is not taken apart, so the order can never be made | Casimir | MRP-11 | open |
| MRP-B16 | Nobody is told that the recipe of an open order has changed | Travis | MRP-12 | open |
| MRP-B19 | A lot does not show what was made from it, or from what it was made | Teh Li Wei | MRP-13 | open |
| MRPB-G1 | Work orders have no planned start, no calendar and no list per work center | Travis | MRP-14 | open |
| MRPB-G2 | The start of a confirmed order cannot be moved | Travis | MRP-14 | open |
| MRPB-G3 | A manufacturing order does not show what it was planned to cost and what it did cost | Travis | MRP-15 | open |

### Service and assets: repair, maintenance, fleet

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| SVC-B1 | The quotation of a cancelled repair still charges the labour | Casimir | SVC-07 | open |
| SVC-B2 | A machine given to a department without a manager keeps its former user as Owner | Travis | SVC-09 | open |
| SVC-B3 | The last repeating maintenance job, on the End Date itself, is not planned | Travis | SVC-11 | open |
| SVC-B4 | A repeating request without a scheduled date plans the next one without a date | Travis | SVC-11 | open |
| SVC-B5 | Details typed by hand on a car are wiped when its model changes | Casimir | SVC-13 | open |
| SVC-B6 | The contracts of a sold car keep running | Travis, Casimir | SVC-18 | open |
| SVC-G1 | A repair cannot be sold on a sales order | Casimir | SVC-01 | open |
| SVC-G2 | A repair cannot be started from the receipt of the customer's product | Casimir | SVC-02 | open |
| SVC-G3 | New equipment does not take the technician of its category | Travis | SVC-09 | open |
| SVC-G4 | The technician gets no to-do for a planned maintenance job | Travis | SVC-10 | open |
| SVC-G5 | A machine does not show how often it fails and how long repairs take | Travis | SVC-12 | not counted: a written decision |
| SVC-G6 | A maintenance team does not show its open, scheduled and urgent requests | Travis | SVC-12 | open |
| SVC-G7 | A vendor bill cannot say which car it is for | Travis | SVC-15 | not counted: a written decision |

### Finance and accounting

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| FIN-B1 | A line with two taxes can get 1 sen too much tax | Casimir | FIN-03 | open |
| FIN-B2 | A tax that should count in the base of the next tax does not | Casimir | FIN-04 | open |
| FIN-B4 | Instalments of a cash-rounded invoice are not rounded to 5 sen | Casimir | FIN-04 | open |
| FIN-B6 | Reduced tax "Always (upon invoice)" does not reduce the tax | Casimir | FIN-05 | open |
| FIN-B8 | An invoice and a credit note paid together become two payments instead of one net payment | Casimir | FIN-09 | open |
| FIN-B9 | After a payment run, later payments can skip a number | Casimir | FIN-09 | open |
| FIN-B10 | The Current Rate of a currency is yesterday's, even after today's rate has come in | Casimir | FIN-06 | open |
| FIN-B11 | Income booked from the bank with a tax is missing from the SST marks | Travis, Casimir | FIN-12 | open |
| FIN-B12 | A lost debt written off by a journal entry is not offered on the invoice | Casimir | FIN-15 | open |
| FIN-B13 | The SST on a purchase is left out of the cost of an office | Travis | FIN-16 | open |
| FINB-B1 | Include Draft Entries leaves out drafts typed by hand | Casimir | FIN-18 | open |
| FINB-B2 | The SST return and its closing entry miss tax booked from a bank line | Travis, Casimir | FIN-19 | open |
| FINB-B3 | A tax chosen on a new invoice or bill line is replaced by the product's tax | Casimir | FIN-22 | open |
| FIN-B3 | The setting Included in Price of a tax has no effect | Casimir | FIN-04 | not counted: a written decision |
| FIN-B5 | Dedicated Payment Sequence of a journal has no effect | Casimir | FIN-04 | open |
| FIN-B7 | No debit note for a customer charged too little | Casimir | FIN-07 | open |
| FIN-B14 | A share of a posted bill can still be changed, without any effect | Travis | FIN-16 | open |
| FINB-G1 | The closing entry of a tax return goes to Miscellaneous Operations, not to Tax Returns | Casimir | FIN-19 | open |
| FINB-G2 | Invoiced by month and Billed by month leave out credit notes and receipts | Casimir | FIN-20 | open |

### Human resources

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| HR-B1 | Two departments can be put above each other, and then both vanish from the Department Chart | Travis | HR-01 | open |
| HR-B2 | An applicant shows a next interview that nobody planned | Casimir | HR-02 | open |
| HR-B3 | A job chosen later on an application brings no recruiter, department or company | Travis | HR-03 | open |
| HR-B4 | A talent without a pool turns into an application without a job | Travis | HR-04 | open |
| HR-B5 | The balance does not follow when a request refused for lack of days is corrected | Casimir | HR-08 | open |
| HR-B6 | An approved allocation can be refused although its days are already taken | Travis | HR-09 | open |
| HR-B7 | A claim with a ready-made category such as Meals gets no account and cannot be booked | Travis | HR-14 | open |
| HR-B8 | Time off after the last day stays when an employee leaves | Travis, Casimir | HR-17 | open |
| HR-B9 | After a raise the employee loses contract dates, contract type, salary structure and working hours | Travis | HR-06 | open |
| HR-B10 | Two versions of the same day and two contracts at the same time are accepted | Travis | HR-06 | open |
| HR-G1 | The same job position can be made twice in one department | Travis | HR-01 | open |
| HR-G2 | A new work phone on the employee does not reach the work contact | Travis | HR-06 | open |
| HR-G3 | Leave is not taken from the days that end first | Travis | HR-12 | not counted: a written decision |
| HR-G4 | An expense in a foreign currency cannot be claimed | Travis | HR-16 | not counted: a written decision |
| HR-G5 | Hours stand among the days in the chart Days left by type | not found out | HR-18 | open |
| HR-G6 | No overview of expenses by employee, by category or still to be paid back | not found out | HR-18 | open |

### Projects and timesheets

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| PRJ-B4 | Switching Recurring Tasks off does not stop repeating tasks | Casimir | PRJ-04 | open |
| PRJ-B5 | Hours can be booked on a project that does not record time | Travis | PRJ-05 | open |
| PRJ-B8 | Changing the project of a task wipes its customer | not found out | PRJ-07 | open |
| PRJ-B9 | A task moved to another project keeps the milestone of the old one, out of sight | Casimir | PRJ-07 | open |
| PRJ-B12 | Income of an order chosen on a project by hand never reaches the project | Casimir | PRJ-08 | open |
| PRJ-B13 | A credit note counts as a cost of the project, its revenue stays | not found out | PRJ-09 | open |
| PRJ-B14 | Hours that are already billed can be deleted | Casimir | PRJ-09 | open |
| PRJ-B15 | A sold service that needs a project is confirmed without one, and no task is made | Casimir | PRJ-10 | open |
| PRJ-B16 | Whether a sold service gets its task depends on the order of the lines | Casimir | PRJ-10 | open |
| PRJ-B19 | A copied project has no tasks and shares the analytic account of the first | Travis, Casimir, the platform (HAP itself) | PRJ-11 | open |
| PRJ-B20 | A task made with Create Task has no customer and no order line, so its hours are not billed | Casimir | PRJ-11 | open |
| PRJ-B23 | A second timesheet of a project takes the entries out of the first | Casimir | PRJ-14 | open |
| PRJ-B24 | Working hours are shown as ringgit | not found out | PRJ-14 | open |
| PRJ-B1 | A service that makes a task cannot start from a task template | Casimir | PRJ-01 | open |
| PRJ-B2 | A renamed project leaves its analytic account with the old name | Travis | PRJ-02 | open |
| PRJ-B3 | An approval stays when the task goes to the next stage | Casimir | PRJ-03 | open |
| PRJ-B6 | Sub-tasks do not take the milestone of their task | not found out | PRJ-06 | open |
| PRJ-B7 | A new project update always starts as On Track | not found out | PRJ-06 | open |
| PRJ-B10 | A project made by a sales order has no status | Casimir | PRJ-08 | open |
| PRJ-B11 | An order's hours cannot be billed up to a chosen date | Casimir | PRJ-08 | open |
| PRJ-B17 | A project template gets an analytic account | Travis | PRJ-11 | open |
| PRJ-B18 | No task can be added to a project template | not found out | PRJ-11 | open |
| PRJ-B21 | A service cannot be invoiced by milestones | Travis, Casimir | PRJ-12 | open |
| PRJ-B22 | The Burndown counts tasks of a project that became a template | not found out | PRJ-13 | open |

### Master data and platform

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| MASTER-B1 | No person or address can be entered for a company, and people of a company cannot be edited | Casimir | MASTER-02 | done by a colleague before the repairs began |
| MASTER-B2 | Every new activity becomes due today: the typed due date is overwritten | Casimir | MASTER-02 | done by a colleague before the repairs began |
| MASTER-B5 | A person can end up in two companies, and a company with contacts can be put under another one | Casimir, the platform (HAP itself) | MASTER-03 | open |
| MASTER-B7 | A product in a sub-category without accounts is booked on the journal's account, not on that of the category above | Casimir | MASTER-07 | open |
| MASTER-B8 | A copied product has no variant, so it can never be sold, bought or stocked | Casimir | MASTER-08 | open |
| MASTER-B11 | Sold on a product stays old after a confirmed order is changed | Casimir | MASTER-13 | open |
| MASTER-B3 | The customer list on an order shows addresses as "Unnamed" and people without their company | Casimir, Teh Li Wei | MASTER-02 | open |
| MASTER-B4 | A launched activity plan says Created Count 0 | Teh Li Wei | MASTER-02 | open |
| MASTER-B6 | Contacts has no list of vendors and none of customers | Travis | MASTER-05 | open |
| MASTER-B9 | A new service or combo keeps the hidden tick Track Inventory | Casimir | MASTER-09 | open |
| MASTER-B10 | A till product can be archived while a till is selling | Casimir | MASTER-12 | open |
| MASTER-B12 | The product lists do not show what is in stock | Casimir | MASTER-13 | open |
| MASTER-B13 | The Configuration Dashboard leaves out most set-up lists | not found out | MASTER-14 | open |
| MASTER-B14 | Maintenance Teams and Equipment Categories stand under Contacts in the menu | not found out | MASTER-14 | open |
| MASTER-B15 | No role can keep the product list without accounting rights | Travis | MASTER-15 | open |
| MASTER-B16 | The purchase roles cannot see Reordering Rules and Packaging Barcodes | Travis | MASTER-15 | open |
| MASTER-B17 | The role Invoicing cannot open Invoice Analysis | Travis | MASTER-15 | open |
| MASTER-B18 | The Sales Manager cannot change delivery methods | Travis | MASTER-15 | open |
| MASTER-B19 | Two pages are open to no business role | Travis | MASTER-15 | open |
| MASTER-B20 | Nobody but an app administrator can press Compute Cost from Bill | Travis | MASTER-15 | open |
| MASTER-B21 | Project Administrator can read the hourly cost of every employee | Travis | MASTER-15 | open |
| MASTER-B22 | The standard role Member reads all invoices and payments and may import, export and share | Travis | MASTER-15 | open |
| MASTER-B23 | A salesperson has no right on the lines of own invoices | not found out | MASTER-15 | open |
| MASTER-B24 | An imported person is not linked to a company in the same file, and a company cannot be matched by its name | the platform (HAP itself) | MASTER-16 | not counted: not seen again |
| MASTER-B25 | An attribute value can be imported without its attribute | not found out | MASTER-16 | open |
| MASTER-B26 | The import report does not say which rows were skipped as doubles | the platform (HAP itself) | MASTER-16 | open |
