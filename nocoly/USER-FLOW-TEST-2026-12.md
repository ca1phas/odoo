# EMS user-flow test, 24–25 December 2026

**中文摘要。** 我们像真的用户一样，在浏览器里把 EMS 的 11 个模块从头到尾做了一遍：191 个流程、1,730 步。
53 个流程完全没问题，59 个做得完但有不足，79 个有 bug。一共找到 128 个 bug 和 110 处缺少的功能，每一个都由另一个测试员重做过一次。
中文结果页面在 [`artifacts/ems-user-flow-test/index.html`](artifacts/ems-user-flow-test/index.html)：请先下载这个文件，再双击打开（GitHub 上直接点开只会看到代码）。页面可以按模块、负责人和结果筛选。
接下来先修好全部 bug，再补上缺少的功能；进度写在本文件最后的清单里。

**In short.** 191 real jobs in 11 modules were done from start to end in the browser, the way a user does them.
53 work, 59 can be finished but something is missing or needs a way round, 79 have an error in at least one step.
That gave 128 bugs and 110 missing features. A second tester repeated every one of them. Colleagues had already
repaired 5 of them by the morning of 25 December.

**State on 25 Dec, 16:54.** Of the 233 findings that were open in the morning, 180 are repaired or built, 7 in part, 12 were
already done when their turn came, 2 cannot be done on the platform, 32 are still open. A second tester has seen 136 of them hold. What was changed,
how to go back and what is left stands in [`artifacts/ems-user-flow-test/repairs.json`](artifacts/ems-user-flow-test/repairs.json).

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
  Travis decided on 25 December: they stay until Teh Li Wei has tested the repairs again; then they are archived, not deleted.
- The warehouses *TEST UAT WMS*, *TEST UAT WMS Branch* and *TEST UAT WMS Recheck B*, the till *TEST UAT POS* and their
  set-up are still in use.

Four entries stood in real journals: PBNK1/2026/00055 was made by mistake and is cancelled; MISC/2026/00013 and
MISC/2026/00014 cancel each other out. A fourth, the credit note RINV/2026/00012 (RM 54.00), was posted in the
journal *Sales* by mistake in the afternoon; it was cancelled at 16:54 and its match with TFS/2026/00046 is undone.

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
| CRM-B1 | A plan step refused for a missing person cannot be put right | Travis, the platform (HAP itself) | CRM-02 | repaired 25 Dec 12:55, tested again by a second tester: A plan step for a default user without a person is still refused, but once the person is chosen (or Ask at Launch) the plan can be saved. The message now stands on Assignment, because HAP throws away the choice in a person cell of a table while that cell itself is marked as wrong. |
| CRM-B2 | Negative days and months are accepted | Teh Li Wei | CRM-01 | repaired 25 Dec 13:15, tested again by a second tester: Days to rot, # Months of a recurring plan, Default Duration and Default Reminder of an activity type and Reminder of an activity refuse numbers below 0 now. |
| CRM-B3 | Sum of Orders includes the tax | Casimir | CRM-03 | repaired 25 Dec 13:15, tested again by a second tester: Sum of Orders on an opportunity now adds up the confirmed orders without tax, the same basis as Expected Revenue. The existing opportunities show the right amount too. |
| CRM-B4 | The planned activities of a deleted opportunity stay in My Activities | Teh Li Wei | CRM-06 | repaired 25 Dec 12:31, tested again by a second tester: When an opportunity is deleted, the activities still planned for it are cancelled at once. Activities already done stay as they are. |
| CRM-B5 | A stage of the old team stays when the opportunity moves to another team | Teh Li Wei | CRM-08 | repaired 25 Dec 12:28, tested again by a second tester: When the sales team of an opportunity changes and its stage belongs to other teams only, the opportunity goes to the first stage (by Sequence, not folded) that the new team has, as in Odoo. A stage for everybody, or one the new team has, stays. |
| CRM-B6 | The summary, days and note of an activity type are not filled in | Teh Li Wei | CRM-09 | repaired 25 Dec 13:15, tested again by a second tester: Choosing an activity type now fills in its summary, the due date (today plus the days, weeks or months of the type) and its note. Activity Types stands above Summary on the form now, because choosing a type replaces the summary. |
| CRM-B7 | The next activity of a type is never planned | Teh Li Wei | CRM-09 | repaired 25 Dec 12:14, tested again by a second tester: Mark Done now plans the next activity when the type of the finished one says Trigger Next Activity: same document, the summary, note and person of the next type, due after its Schedule. Nobody named on the type: it goes to the person who pressed Mark Done. Types that only suggest a next activity plan nothing, as in Odoo. |
| CRM-B8 | The calendar event does not follow a meeting that is moved or cancelled | Teh Li Wei | CRM-10 | repaired in part 25 Dec 12:18, tested again by a second tester: Activities has a new view, Meetings Calendar: it shows every meeting at its present time, moves with it and drops it when it is cancelled. The event in a person's own Nocoly calendar still does not follow: a workflow step of the platform can only make such an event, not change or delete one, and gives no event number back. Meeting Start now says so. **Missing:** The personal calendar event stays where it was; it has to be moved or deleted by hand. Mending it needs an outside service with a login to the calendar, or Nocoly to add the step. Calls and to-dos keep a hidden meeting time and are left out of the view. |
| CRM-B9 | Reschedule opens an empty window for a meeting | Teh Li Wei | CRM-10 | repaired 25 Dec 13:09, tested again by a second tester: Reschedule on a meeting now asks for the new start and end; on every other activity it asks for the due date as before. |
| CRM-B10 | A whole-day meeting stands in the calendar for one hour | Teh Li Wei, the platform (HAP itself) | CRM-10 | repaired 25 Dec 13:06, tested again by a second tester: A meeting with All Day ticked now stands in the All Day row of the personal calendar. A meeting with hours is made as before. |
| CRM-B11 | Two steps of a plan with the same summary get each other's date and note | Teh Li Wei | CRM-11 | repaired 25 Dec 12:34, tested again by a second tester: Each activity of a plan now has the date, note and person of its own step, also when two steps have the same summary. The date is worked out from the launch row of the step itself; the search by summary is gone. |
| CRM-B12 | One month after 31 January becomes 3 March | Teh Li Wei | CRM-11 | repaired 25 Dec 12:34, tested again by a second tester: A plan step some months later ends on the last day of a shorter month: one month after 31 January is 28 February. The same holds for steps before the Plan Date. |
| CRM-B13 | A plan can be started without saying what it is for | not found out | CRM-11 | repaired 25 Dec 13:36, tested again by a second tester: A plan started from the list Activity Plan Launches must say what it is for: About is required. Plans are offered only once that is known, so a plan for orders can no longer be started for nothing or for a contact. |
| CRM-B14 | The reminder of a planned activity comes at 23:45 the night before | Teh Li Wei | CRM-11 | repaired 25 Dec 13:40, tested again by a second tester: Activities made by a plan are due at 09:00 of their day, and the reminder comes 15 minutes before the due time, so at 08:45 on the day itself and no longer the night before. |
| CRM-B15 | An opportunity added with + under a month on Forecast does not land in that month | Casimir | CRM-13 | repaired 25 Dec 13:28, tested again by a second tester: A deal added with + under a month on Forecast now stands in that month and gets the last day of it as Expected Closing. If a closing date is typed on the new deal, that date counts and the deal goes to its month. |
| CRM-B16 | The retired Quotation button is still on every Forecast card and makes quotations without an opportunity | Travis | CRM-13 | repaired 25 Dec 13:28, tested again by a second tester: The Forecast cards and records now offer New Quotation instead of the retired Quotation button. The quotation is linked to its opportunity and counted there. |
| CRM-B17 | The team filter of All Opportunities only works at the second press on Query | the platform (HAP itself) | CRM-14 | repaired 25 Dec 13:40, tested again by a second tester: The filters above All Opportunities work at once: choose a team, click beside the list, and only that team's opportunities are shown. The Query button is gone from this view. |
| CRM-G1 | A stage, a source or an activity plan made by mistake can never be taken away | Travis, Teh Li Wei | CRM-01 | built 25 Dec 16:03: Stages, Sources and Activity Plans now have Archive and Unarchive and a view Archived. An archived one is gone from its list, the pickers and the columns of the pipeline boards. A stage that still has opportunities is not archived; whoever pressed gets a message why. |
| CRM-G2 | One person can be in two sales teams without a word | Teh Li Wei | CRM-01 | built in part 25 Dec 15:41: While a sales team is made or edited, Already in Other Teams now names the other active teams that one of the members is in, before saving. The other membership is not ended by itself: somebody takes the person out of the other team by hand. **Missing:** Missing: ending the other membership on saving, as Odoo does. An update step that subtracts the members ran without effect. Finding out why with a trial value in the live workflow was refused by the permission system, so that step was taken out again. After saving in two teams nothing reminds of it  |
| CRM-G3 | The note of a plan step has no place on the plan | Teh Li Wei | CRM-02 | built 25 Dec 16:53: The table of steps on an activity plan has a column Note, and a step can be opened in its own window from the row. The note comes along to the activity when the plan is launched. |
| CRM-G4 | A salesperson in no team leaves the opportunity without a sales team | Casimir | CRM-04 | built 25 Dec 15:00: An opportunity of a salesperson who is in no sales team now gets the first active sales team (the oldest: Sales) a few seconds after saving, as in Odoo. A team that was chosen stays. |
| CRM-G5 | A prospect's address, job position and website cannot be noted | Casimir, Teh Li Wei | CRM-05 | built 25 Dec 15:30: An opportunity now has Job Position, Website and an address (Street, Street 2, Country, State, City, ZIP) on Extra Info. Choosing a contact fills them in; the first quotation gives them to the new company and person; a merge hands them on. |
| CRM-G6 | Similar Leads only finds the very same contact, and only on the newer record | Teh Li Wei | CRM-06 | built 25 Dec 15:30: Similar Leads now finds opportunities with the same contact or company, phone number or email domain (for free mail such as Gmail: the same address). It stands as its own tab on both opportunities and is always up to date; while a new one is typed, the matches show on the form with their salesperson. |
| CRM-G7 | Two opportunities cannot be merged | Travis | CRM-06 | built 25 Dec 14:49: Two to five opportunities can be ticked in All Opportunities (or Lost) and made one with the new button Merge. The most advanced one stays (open before lost, then stage, probability, the oldest). It takes over the activities, orders, activity plans, notes and tags of the others and fills in what it lacks. The others get the status Merged, are archived and say under Merged Into where they went. Whoever pressed gets a notice with the result. |
| CRM-G8 | All Opportunities shows lost deals like live ones | Teh Li Wei | CRM-07 | built 25 Dec 14:51: All Opportunities now lists only open and won opportunities. Lost ones stand in the view Lost; restored ones come back. Merged ones are left out too. |
| CRM-G9 | Mark Done does not ask for the outcome | Teh Li Wei | CRM-09 | built 25 Dec 15:00: Mark Done now opens a window with Feedback, where the outcome can be written; it may stay empty. The feedback is kept on the activity, below Notes, and stands in the list of activities of the opportunity. |
| CRM-G10 | The cards of the pipeline do not show what is planned or late | Travis, Teh Li Wei | CRM-09 | built 25 Dec 16:43: The cards of Pipeline and My Pipeline show Activity State (Overdue, Today or Planned) and Next Activity Deadline of the earliest planned activity; a deal without one shows neither. Both stand on the opportunity too and can be used in filters. |
| CRM-G11 | The months on Forecast run January to December without a year | Casimir | CRM-13 | built 25 Dec 16:31: Forecast has one column per month with its year, beginning with the current month: December 2026, January 2027 and so on. Moving a card, adding one under a month and typing a date all keep the month and Expected Closing in step. |
| CRM-G12 | The forecast shows no weighted amount | Casimir | CRM-13 | built 25 Dec 16:45: An opportunity has Prorated Revenue (Expected Revenue times Probability), beside Probability on the form and first on the card of Forecast. The total per month stands in a new table, Forecast by month, on Pipeline Analysis. |
| CRM-G13 | Opportunities without a closing date are missing from Forecast | Casimir | CRM-13 | built 25 Dec 16:31: Open opportunities without an Expected Closing stand in the first column of Forecast, Not specified. Drag one to a month and it gets the last day of that month; drag one there and its date is taken away. |
| CRM-G14 | The pipeline cannot be read by campaign, source, medium or team | Casimir | CRM-14 | built 25 Dec 16:45: Pipeline Analysis has four more tables: Pipeline by campaign, by source, by medium and by sales team, each with the number of opportunities and the expected revenue by month. The filter Created works on them too. |
| CRM-G15 | The invoicing target of a sales team is not compared with anything | Casimir | CRM-14 | open |

### Sales

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| SALES-B1 | No contact or address can be saved under a company | Travis | SALES-01 | done by a colleague before the repairs began |
| SALES-B2 | A discount typed on a new order line is gone after saving | Casimir | SALES-06 | repaired 25 Dec 15:05, tested again by a second tester: A discount typed on an order line now stays, also when it is typed in the same save as the quantity, the product or the unit on a saved line. When only the quantity, product or unit changes later, or another price list is chosen, the price list fills the discount again. |
| SALES-B3 | Hide Prices of a template does not reach the quotation | Travis | SALES-07 | repaired 25 Dec 12:54, tested again by a second tester: A quotation made from a template keeps the template's Customer's Copy choice, such as Hide Prices, on each heading. |
| SALES-B4 | Recreate of an order made from a template takes the template's lines, not the order's | Travis | SALES-07 | repaired 25 Dec 12:51, tested again by a second tester: Recreate of an order made from a template keeps the order's own lines. A new quotation still takes the lines of the template that is chosen, also when another one is chosen after it. |
| SALES-B5 | Recreate keeps the old date, expiration, customer reference and down payment lines | the platform (HAP itself) | SALES-07 | repaired 25 Dec 12:51, tested again by a second tester: Recreate starts with the date of today, a new expiration and an empty customer reference. The old Down Payments heading and its lines leave the new quotation about 20 seconds after saving. |
| SALES-B6 | A new combo line is reported as not added although it is added | Casimir | SALES-08 | repaired 25 Dec 13:33, tested again by a second tester: A new combo line no longer brings the message that its products were not added while they are added. The workflow waits for the price and then adds the products itself, or names the choice that is missing. |
| SALES-B7 | Changing the choice in a combo leaves two failed runs each time | Casimir | SALES-08 | repaired 25 Dec 13:33, tested again by a second tester: Changing the choice in a combo leaves no failed runs any more: the price and the stock workflows end quietly when the line is already gone. |
| SALES-B8 | Goods of an order line set to 0 are still sent with the delivery | Teh Li Wei | SALES-10 | repaired 25 Dec 16:15: When an order line is set to 0, its cancelled operation is not reserved again and is not sent, also when the line is raised again afterwards: the delivery then sends only the new quantity. |
| SALES-B9 | The Deadline of a delivery keeps the date of a cancelled operation | Teh Li Wei | SALES-10 | repaired 25 Dec 12:51, tested again by a second tester: A cancelled operation no longer decides the Deadline of its delivery. A new Delivery Date on the order now reaches the delivery and stays there. |
| SALESB-B1 | Invoices credited in full are still counted as overdue | Casimir | SALES-17 | repaired 25 Dec 12:31, tested again by a second tester: The tile Overdue invoices on the Sales Performance Dashboard leaves out invoices that are credited in full, as well as paid ones. |
| SALES-G1 | The salesperson is not told when a delivery is closed short | Teh Li Wei | SALES-04 | built 25 Dec 16:46: When a delivery is finished with No Backorder and goods of the order were not sent, the salesperson gets an activity on the order. It names the delivery, the product and the quantity that was not sent. |
| SALES-G2 | An order whose delivery was closed short never reads Fully Invoiced | Casimir | SALES-04 | built 25 Dec 15:25, tested again by a second tester: An order whose delivery was closed short now reads Fully Invoiced once what was delivered is invoiced and no delivery is open any more. This is for goods invoiced on delivered quantities. It also follows when the rest is cancelled after invoicing. |
| SALES-G3 | A quotation line says Not Enough Stock but not how many there are | Casimir | SALES-04 | built 25 Dec 15:32, tested again by a second tester: A quotation line now shows Available and Forecasted Stock beside Not Enough Stock, in the table and in the window of the line. Both are for goods on a quotation, as Availability was. |
| SALES-G4 | An optional extra cannot be marked on a quotation | Travis | SALES-07 | built 25 Dec 16:30: A section or subsection of a quotation can be ticked Optional Line. The lines below it then go to quantity 0 and do not count; the salesperson types the quantity when the customer takes one. Unticking puts the lines that stand at 0 back to 1. |
| SALES-G5 | A delivery charge cannot be taken off a confirmed order | not found out | SALES-09 | built 25 Dec 16:12: A confirmed order with a shipping charge that is not invoiced yet has the button Remove Shipping. It asks first, then takes the charge off and empties Delivery Method. Other lines stay protected. |
| SALESB-G1 | The route cannot be chosen on a sales order line | Teh Li Wei | SALES-16 | built 25 Dec 16:12: Route can be chosen on a goods line of a quotation, in the table and in the line window. With Dropship this one line is bought from the vendor and sent straight to the customer, while other lines leave from stock. After Confirm the route is fixed. |

### Point of Sale

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| POS-B1 | A new cash journal cannot take the company loss account | Casimir | POS-01 | repaired 25 Dec 12:26, tested again by a second tester: Loss Account on a journal now also offers accounts of type Other Expenses, so a new cash or bank journal can take 999002 Cash Difference Loss. |
| POS-B4 | A shop takes any price list as its default, foreign currency too | Travis | POS-02 | repaired 25 Dec 12:26, tested again by a second tester: Default Pricelist on a shop offers only active lists in ringgit that stand in its Available Pricelists. A shop whose default list was taken out of Available Pricelists cannot be saved and says what to do. |
| POS-B6 | After Cancel Session the till card still says Open Session | Casimir | POS-03 | repaired 25 Dec 12:06, tested again by a second tester: After Cancel Session the till card of the shop says Closed again, with no session behind it. |
| POS-B7 | The first float of a shop is booked as a gain | Casimir | POS-03 | repaired 25 Dec 12:06, tested again by a second tester: The first float a shop puts in its drawer is no longer booked as a gain. From the second session on, an opening count that differs from the last closing is booked as before. |
| POS-B10 | Return Mode of a preset does nothing on the till | Travis | POS-11 | repaired in part 25 Dec 12:01, tested again by a second tester: Choosing a preset with Return Mode on the till now opens the orders and tells the cashier to press Refund on the old sale. The article can no longer be sold by mistake under the return preset. **Missing:** In Odoo 19.0 the preset makes every quantity negative, without an old sale. That is not possible here yet, see POS-B11. |
| POS-B11 | Goods without a receipt and exchanges cannot be paid at the till | Travis | POS-11 | repaired in part 25 Dec 12:01, tested again by a second tester: The till says why an order with goods coming back cannot be paid and what to do instead, and the key +/-, which led into that dead end, is gone. Goods come back with Refund on the old sale; the new article is a sale of its own. **Missing:** A return without a receipt and an exchange on one order, as Odoo has them, are still to be built. The stock return, the payment check and the closing read the old sale (POS: Return Stock, POS: Apply Payment, POS Sub - Work out what an order posts), and an order has room for one transfer only. |
| POS-B12 | A card payment corrected to cash stays in the card count | Casimir | POS-12 | repaired 25 Dec 11:48, tested again by a second tester: When a card payment is corrected to cash (or to a customer account), the card amount expected in Counted by Method goes down within seconds. |
| POS-B13 | The payment of a paid order can be deleted | Casimir | POS-12 | repaired 25 Dec 12:06, tested again by a second tester: The payment of a paid order can no longer be deleted, neither from the payment list, nor from the order. A payment of an order that is still unpaid can be deleted in the new view Unpaid Orders of POS Payments. |
| POS-B16 | The till still books cash moves while the closing waits for the manager | Travis, Casimir | POS-14 | repaired 25 Dec 12:01, tested again by a second tester: While a session is being closed, the till no longer offers Cash in / out. When the window was still open from before, saving a cash move is refused with a message. |
| POS-B17 | A card difference is taken off the customers' account, not off the bank | Casimir | POS-14 | repaired 25 Dec 12:01, tested again by a second tester: A card count difference now comes off the bank account the card payments were booked on. The bank ends at the counted amount, the loss is booked, and nothing stays open on the customers' account. |
| POS-B18 | The tab that opens first offers other products and prices than the till | Travis | POS-15 | repaired 25 Dec 14:04: The register on the Point of Sale tab now offers the same products, tabs, sizes, prices and sets as the shop's real till. |
| POS-B19 | The Point of Sale tab does not round cash to 5 sen | Travis | POS-15 | repaired 25 Dec 14:04: The Point of Sale tab rounds cash to 5 sen as the shop says, for sales and refunds, also when they start on the Orders page. Cards are not rounded. |
| POS-B20 | After Park the next order keeps the customer and his price list | Travis | POS-15 | repaired 25 Dec 14:04: Park now leaves an empty order: the customer and his price list go with the parked order. |
| POS-B2 | Two cash methods may share one cash journal | Casimir | POS-01 | being worked on: A cash journal that an active cash method already uses is no longer offered to another method. A bank journal can still be shared. |
| POS-B3 | A till without a name can be made | Travis | POS-01 | built 25 Dec 14:38, tested again by a second tester: A terminal can only be saved with a name and a shop, on the Point of Sale tab and on the normal form. |
| POS-B5 | Open Session is still offered while a session is open | Travis | POS-03 | built 25 Dec 14:38: Open Session is offered only on an active shop that has no open session. It comes back when the session is closed or cancelled. |
| POS-B8 | The till does not know the barcodes of packs | Travis | POS-05 | built 25 Dec 14:58, tested again by a second tester: Scanning the barcode of a pack at the till puts all its pieces on the order: a Pack of 6 adds 6. It also works for products with lots. |
| POS-B9 | A preset with orders by time never asks for the time | Travis | POS-06 | built 25 Dec 15:09, tested again by a second tester: A preset with orders by time now asks at the till when the order must be ready. A time that has all its orders is marked full and cannot be chosen, and the order, the receipt and the list of orders show the time. |
| POS-B14 | A typed till order fills neither price nor tax of a product | Casimir | POS-12 | built 25 Dec 14:53: On a typed till order, choosing the product fills its sales price (with the extra of the variant) and its sales tax. Both can still be changed by hand. |
| POS-B15 | A payment cannot be matched with a till sale on account | Casimir | POS-09 | built 25 Dec 15:51: An open journal item now has a button Reconcile. It shows the open items of the same customer or vendor on the other side; the ones you choose are matched, in full or in part. So a payment settles a till sale on account, and a bill or invoice matched this way reads Paid. |
| POS-B21 | An unfinished tab stands on the till page | Travis | POS-15 | built 25 Dec 14:38, tested again by a second tester: The unfinished tab Custom View is hidden from the till page and renamed ZZ obsolete – Custom View. Nothing was deleted. |
| POS-B22 | Active Sessions, Session Reconciliation and Cashier Orders are not filtered | Travis | POS-16 | built 25 Dec 14:38: Active Sessions lists only sessions that are not closed. Session Reconciliation lists sessions being closed or closed, with expected cash, counted cash and difference side by side. Cashier Orders groups the orders by cashier. |
| POS-B23 | Consolidate Orders opens with empty dates on a new shop | Casimir | POS-17 | being worked on: A new shop starts with the month it is made in as its first period, so Consolidate Orders opens with both dates filled in. |

### Purchase

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| PURCHASE-B3 | The request prints our own product name above the vendor’s | Casimir | PUR-02 | repaired 25 Dec 12:45, tested again by a second tester: The printed request shows only the vendor's code and name with the purchase text below it; our own product name is no longer printed above it. |
| PURCHASE-B5 | A new price on a confirmed order makes a receipt for goods nobody expects | Casimir | PUR-04 | repaired 25 Dec 11:46, tested again by a second tester: A new price or discount on a confirmed purchase order now changes only the price of the goods still to be received. Only a new quantity, unit or product asks for goods, so no surprise receipt is made. |
| PURCHASE-B6 | A bill for two orders is counted wholly on the first order chosen | Casimir | PUR-10 | repaired 25 Dec 13:36, tested again by a second tester: Purchase Matching gives an order only the bill lines it still has room for. The rest stays unmatched for another order, and the message names those lines. An order that took nothing is no longer noted on the bill. |
| PURCHASE-B11 | A reversed bill's credit note and new draft do not name the purchase order | Casimir | PUR-12 | repaired 25 Dec 13:20, tested again by a second tester: The credit note of a reversed bill and the new draft to correct now carry the Purchase Orders of the bill, so the order lists all three documents. |
| PURCHASE-B15 | An order has one expected date, so goods that are due later count as late | Travis | PUR-14 | repaired 25 Dec 13:19, tested again by a second tester: Every purchase order line now has its own Expected Arrival: the Order Deadline plus the vendor's delivery time for that product. A day entered by hand on the order goes to all its lines. On time is judged by the day of the line. |
| PURCHASE-B16 | The vendor's on-time rate is an average of lines, not of quantities | Travis | PUR-14 | repaired 25 Dec 12:59, tested again by a second tester: The vendor's on-time share on the Purchase Dashboard is now the quantity that came on time divided by the quantity ordered, so a small line no longer weighs as much as a large one. |
| PURCHASE-B17 | The filters Status and Billing Status above Requests for Quotation are empty | Travis | PUR-14 | repaired 25 Dec 12:35, tested again by a second tester: Above Requests for Quotation the filters Status and Billing Status now offer their choices; Status takes several at once, so RFQ and RFQ Sent show the open requests. |
| PURCHASE-B1 | Receiving the goods does not acknowledge the order | Casimir | PUR-02 | built 25 Dec 15:02: A receipt that is done, in full or in part, ticks Acknowledged on its purchase order. The order leaves the list Not Acknowledged and no longer offers Acknowledge or Send Reminder. |
| PURCHASE-B2 | A printed request is not marked as sent | Casimir | PUR-02 | built 25 Dec 15:02, tested again by a second tester: A request has a new button Print RFQ. It downloads the request as a PDF, and the status changes from RFQ to RFQ Sent. Nothing is sent to the vendor. |
| PURCHASE-B4 | A buyer cannot reach the price comparison | Casimir | PUR-03 | built 25 Dec 15:20, tested again by a second tester: Opening a line of a request or order now shows The Same Product on Other Orders: every other offer for that product, the cheapest first, in ringgit. A buyer no longer needs the hidden worksheet to compare prices. |
| PURCHASE-B7 | The matching page leaves out ordered goods that have not come yet | Casimir | PUR-10 | built 25 Dec 14:36: Purchase Matching now lists every line of a confirmed order that has less billed than ordered, also when the goods have not come yet. |
| PURCHASE-B8 | Several orders cannot be put on one bill | Travis | PUR-10 | already done when its turn came: Several purchase orders of one vendor and currency ticked together now go on one bill. Casimir built this today with a new Create Bill button and workflow; checked and found working. |
| PURCHASE-B9 | A posted bill is listed as not matched but cannot be matched | Casimir | PUR-10 | open |
| PURCHASE-B10 | A vendor's deposit cannot be put on the order | Casimir | PUR-10 | open |
| PURCHASE-B12 | A vendor's own credit note cannot be matched with the order | Casimir | PUR-12 | open |
| PURCHASE-B13 | A buyer cannot choose Dropship on a purchase order | not found out | PUR-13 | built 25 Dec 14:47: A buyer can choose Dropship in Deliver To of a request. A Dropship Address is then asked for, and the goods go from the vendor to that customer without touching the stock. |
| PURCHASE-B14 | The Incoterm Location does not reach the vendor's bill | not found out | PUR-13 | open |
| PURCHASE-B18 | The buyer does not see the vendor's on-time rate where the vendor is chosen | Travis | PUR-14 | built 25 Dec 15:51, tested again by a second tester: A new request shows the vendor's On-Time Delivery under the vendor as soon as he is chosen, e.g. 25%. The contact shows the same On-time Rate beside Purchase Order Count, and its tab Purchase Orders has a list On-time Delivery with the lines behind the rate. |

### Inventory (WMS)

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| WMS-B1 | A storage category accepts the same product or package type twice | Travis | WMS-01 | repaired 25 Dec 13:52, tested again by a second tester: A storage category takes a product or a package type only once; a second line is refused with "Record submission failed: Duplicate data". Capacity lines are now added after the new category or package type is saved, so a closed form no longer leaves a line without a category that blocks others. |
| WMS-B3 | The weight of a line in Cartons counts the cartons as single pieces | Travis | WMS-02 | repaired 25 Dec 13:09, tested again by a second tester: Weight and Volume of a line count the quantity in the unit of the product: 2 Cartons of 12 at 0.2 kg weigh 4.80 kg. The totals on transfers and batches follow. |
| WMS-B6 | A detailed line set to 0 keeps its goods reserved | Teh Li Wei | WMS-07 | repaired 25 Dec 12:35, tested again by a second tester: A detailed line that somebody sets to 0 gives its reserved goods back at once. Check Availability reserves them again. |
| WMS-B7 | Put In Pack does not look at Picked: everything goes into one box | Teh Li Wei | WMS-08 | repaired 25 Dec 13:25, tested again by a second tester: When Picked is ticked on an operation, Put In Pack puts only those goods into the box; tick the next one and the next Put In Pack makes a second box. With nothing ticked everything goes into one box, as before. |
| WMS-B9 | The same lot number can be made twice for one product | Travis | WMS-09 | repaired by hong (Travis) 25 Dec 12:36; tested again in the browser by Teh Li Wei 25 Dec 14:32: refused for the same product, accepted for another |
| WMS-B10 | Expired goods are reserved for deliveries, and even first | Teh Li Wei | WMS-09 | repaired 25 Dec 12:04, tested again by a second tester: Goods whose removal date is before the planned day of the transfer are no longer reserved. The next good lot is taken, in every removal strategy; if there is not enough good stock, the rest stays open. |
| WMS-B11 | A serial number that is already delivered can be delivered again | Teh Li Wei | WMS-10 | repaired 25 Dec 12:15, tested again by a second tester: A serial number that is already with the customer, or that has already left the place, is refused at Validate with a message on the transfer. After a return it can be delivered again. |
| WMSB-B1 | A serial number can be counted as 2 pieces | Teh Li Wei | WMS-11 | repaired 25 Dec 12:32, tested again by a second tester: A serial number can only be counted as 0 or 1. Any other count is refused with a reason, and Apply does not change the stock. |
| WMSB-B2 | A reordering rule for a shelf finds no route by itself, so nothing is ordered | Travis | WMS-13 | repaired 25 Dec 12:13, tested again by a second tester: A reordering rule for a shelf without a route now also looks at the stock rules of the locations above it, nearest first, and takes Buy, Manufacture or the route of its product by itself. |
| WMSB-B3 | After a warehouse gets another short name, rules for its shelves can no longer order | Travis, Teh Li Wei | WMS-13 | repaired 25 Dec 12:13, tested again by a second tester: When a warehouse or a location gets another name, the stock rules that bring goods into it take the new path along, so rules for its shelves can still order. |
| WMSB-B4 | In a warehouse that receives in two steps the goods of a shelf rule are not put on the shelf, and the rule orders them again | Teh Li Wei | WMS-13 | repaired 25 Dec 13:30, tested again by a second tester: In a warehouse that receives in two or three steps, goods ordered for a shelf now go from Input straight to that shelf, and the reordering rule counts them: it does not order them again. Tested once more by Li Wei, 25 Dec 19:46, with three steps and two products on one receipt: holds. |
| WMSB-B5 | Two reordering rules for the same product and place are accepted | Teh Li Wei | WMS-13 | repaired 25 Dec 13:24, tested again by a second tester: Only one active reordering rule stays per product and place. A second one is archived within seconds and its maker is told (Casimir's workflow of today), Unarchive is refused while another is active, and now a rule whose Location is changed to a place that has one already is archived too, with a notice. Tested once more by Li Wei, 25 Dec 18:50: holds. Two small points: the notice shows the name as ["REO/00184"], and the reason of a refused *Unarchive* is only in the message list, nothing appears on the screen. |
| WMSB-B6 | Goods on the road between two warehouses drop out of the product's Total Value | Casimir | WMS-14 | repaired 25 Dec 13:27, tested again by a second tester: The product's Total Value now also counts the company's goods on the road between two warehouses. On Hand still leaves them out. Tested once more by Li Wei, 25 Dec 19:49: holds. |
| WMSB-B7 | A next-step transfer can be Ready with nothing reserved, so Validate is refused | Teh Li Wei | WMS-14 | repaired in part 25 Dec 13:25, tested again by a second tester: When goods arrive, the next transfer is first left to its own reservation for 7 seconds before the second look for stock starts. Both used to clear each other's lines, so a transfer could be Ready with nothing reserved. **Missing:** Not cured for certain: when HAP is slow the own reservation takes 12 to 14 seconds and the two still overlapped at the end (2 of 8 in the last test, both came out right). A code step may last 10 seconds at most, so the wait cannot be longer. A transfer without any line is still set to Ready instead  |
| WMSB-B8 | A receipt of a hand-typed purchase takes over the newest reordering rule of the app and unlinks another customer's delivery | Travis, Teh Li Wei | WMS-15 | repaired 25 Dec 11:58, tested again by a second tester: A purchase line without a reordering rule now gives a receipt without one. Goods that arrive only free operations that wait for the same product, so a delivery keeps its link to the purchase made for it. |
| WMSB-B9 | Goods a customer returns stop at Input: no transfer brings them to the shelf | Teh Li Wei | WMS-16 | repaired 25 Dec 13:38, tested again by a second tester: Goods a customer returns now get their next transfer too: in a warehouse with two or three steps in, they go from Input on to the shelf like any receipt. A return of an internal step (Stock back to Input) is not sent round again. Tested once more by Li Wei, 25 Dec 19:35, with three steps: holds. |
| WMSB-B10 | Lines and transfers chosen on a saved batch are lost at Save, so no wave can be made by hand | Teh Li Wei | WMS-18 | repaired 25 Dec 13:31, tested again by a second tester: Transfers and detailed lines chosen on a saved batch are kept at Save: the transfers join the batch, and Add to Wave puts the chosen lines in a wave. |
| WMSC-B1 | A scrap with Should Replenish orders nothing when there is no reordering rule for that product at that exact place | Teh Li Wei | WMS-12 | repaired in part 25 Dec 14:12, tested again by a second tester: A scrap with Should Replenish now orders the scrapped quantity also when there is no reordering rule at that place: through the vendor, the bill of materials or the route of the product. The scrap then names the document, or says plainly that no route supplies the product. Not finished for users yet: since 06:41 on 25 December a scrap made on the Scrap page cannot be confirmed at all (another fault, see left). **Missing:** The button on the Scrap page works again since 14:09 (Validate Scrap (Native) was repaired), so this finding can now be repeated from there. An inactive one-time rule stays behind per scrap, as with the button Replenish. |
| WMSC-B2 | A transfer scanned in part and validated on its form is posted in full, without a question | Teh Li Wei | WMS-22 | repaired 25 Dec 14:17, tested again by a second tester: Validate on the transfer form now does what the station does with a transfer that was scanned in part: a line of which only some pieces were scanned takes the scanned quantity, and Create Backorder or No Backorder is asked before anything is moved. |
| WMSD-B1 | Goods that belong to somebody else are counted in the product's Total Value | Casimir | WMS-20 | repaired 25 Dec 13:27, tested again by a second tester: The product's Total Value no longer counts goods that belong to somebody else. On Hand still shows them. Tested once more by Li Wei, 25 Dec 19:47, with the return of such goods: holds. |
| WMSD-B2 | The value of the stock is a few sen off, because it is worked out from a rounded cost | Casimir | WMS-20 | being worked on: The value of the stock is now worked out from the cost before rounding, so it equals the sum of the movements, on the product and in the Stock list. A movement also keeps its value when it is looked at again. |
| WMSD-B3 | Allocation does not put an urgent delivery first | Teh Li Wei | WMS-19 | repaired by Teh Li Wei, seen working in the browser 25 Dec 14:11 |
| WMSD-B4 | Allocation of a batch counts only one of its receipts | Teh Li Wei | WMS-19 | repaired by Teh Li Wei, seen working in the browser 25 Dec 14:16 |
| WMS-B2 | After a warehouse gets another short name its operation types kept the old barcodes (repaired at 20:36, seen working) | Teh Li Wei | WMS-01 | done by a colleague before the repairs began |
| WMS-B4 | The reason for a relocation is not shown in Moves History | Teh Li Wei | WMS-06 | built by Teh Li Wei, seen working in the browser 25 Dec 14:22 |
| WMS-B5 | A line in Detailed Operations of an open transfer cannot be deleted | Travis | WMS-07 | open |
| WMS-B8 | Create New Lots/Serial Numbers switched off does not stop new lots on a receipt | Teh Li Wei | WMS-09 | built 25 Dec 16:49: Where an operation type has Create New Lots/Serial Numbers off and Use Existing Lots/Serial Numbers on, a receipt no longer makes a lot for a typed number that does not exist. The number stays on the line, and Validate asks for a lot that exists. |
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
| MRP-B4 | An order finished in parts books too few work minutes | Travis | MRP-06 | repaired 25 Dec 13:39, tested again by a second tester: When only part of an order is made, the minutes of its work orders are worked out again for the number made: set-up and clean-up count in full. |
| MRP-B11 | A sales order does not list the manufacturing orders made for it | Teh Li Wei | MRP-10 | repaired 25 Dec 12:40, tested again by a second tester: A manufacturing order made for a sales order (Replenish on Order) now names that order in Sales Order, and the sales order lists it under Other Info > Manufacturing Orders. |
| MRP-B12 | After a cancelled sales order the notice names only the last manufacturing order | Teh Li Wei | MRP-10 | repaired 25 Dec 12:54, tested again by a second tester: When a sales order is cancelled or lowered, the notice names every open manufacturing order that was made for it, not only the last one. |
| MRP-B15 | Validate on a draft return with a line set to 0 fails and says nothing | Teh Li Wei | MRP-11 | already done when its turn came, tested again by a second tester: Validate on a draft return with one line set to 0 works: the line with 0 is cancelled and the rest is taken back into stock. |
| MRP-B17 | An order for a variant does not take the recipe of that variant | Travis | MRP-12 | repaired 25 Dec 11:52, tested again by a second tester: An order for a variant now takes the bill made for that variant. With an equal Sequence it goes before the general bill; a lower Sequence still wins. |
| MRP-B18 | The recipe of another variant is offered and accepted | Travis | MRP-12 | repaired 25 Dec 16:03: The Bill of Material list on a manufacturing order offers only general bills and the ones of its variant. When the product of a draft order is changed and its bill does not fit any more, the order now takes the right bill by itself, with its components; when there is no bill for the new product the field is emptied. |
| MRP-B20 | A serial number that is already in stock can be made again | Teh Li Wei | MRP-13 | repaired 25 Dec 12:27, tested again by a second tester: A serial number that is in stock already cannot be made again. Produce and Produce All stop before any component is used, and the person who asked is told why. |
| MRP-B21 | Taking a product with lots apart takes any lot, not the one of the order | Casimir | MRP-13 | repaired 25 Dec 12:25, tested again by a second tester: An unbuild order now asks for the Lot/Serial Number when the product has lots or serial numbers, and exactly that lot leaves the stock. If the lot has too little, nothing is taken and the order stays a draft. |
| MRP-B22 | After an unbuild, parts with lots stay out of stock although the unbuild order says Done | Casimir | MRP-13 | repaired 25 Dec 16:26: When an order is taken apart, parts with lots go back into stock in the lots the manufacturing order used. Without a manufacturing order, a bill whose parts have lots or serial numbers is now refused: nothing moves, the unbuild order stays a draft and a notice asks for the manufacturing order. |
| MRPB-B1 | A work order moved to another work center keeps the old expected minutes | Travis | MRP-14 | repaired 25 Dec 13:39, tested again by a second tester: When the Work Center of an open work order is changed, its expected minutes are worked out again with the times, speed and capacity of the new work center. |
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
| MRP-B14 | A set inside a recipe is not taken apart, so the order can never be made | Casimir | MRP-11 | built 25 Dec 16:43: A set inside a recipe is taken apart: a manufacturing order asks for the parts of the set, times its quantity, instead of the set. This also works for a set inside a set, and when the product is taken apart by its bill. |
| MRP-B16 | Nobody is told that the recipe of an open order has changed | Travis | MRP-12 | open |
| MRP-B19 | A lot does not show what was made from it, or from what it was made | Teh Li Wei | MRP-13 | open |
| MRPB-G1 | Work orders have no planned start, no calendar and no list per work center | Travis | MRP-14 | open |
| MRPB-G2 | The start of a confirmed order cannot be moved | Travis | MRP-14 | open |
| MRPB-G3 | A manufacturing order does not show what it was planned to cost and what it did cost | Travis | MRP-15 | open |

### Service and assets: repair, maintenance, fleet

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| SVC-B1 | The quotation of a cancelled repair still charges the labour | Casimir | SVC-07 | repaired 25 Dec 11:52, tested again by a second tester: When a repair is cancelled, its services on the quotation go to 0 like its parts, so nothing is charged. Set to Draft brings parts and services back. |
| SVC-B2 | A machine given to a department without a manager keeps its former user as Owner | Travis | SVC-09 | repaired 25 Dec 13:12, tested again by a second tester: A machine given to a department without a manager no longer keeps its former user as Owner. The same goes when no department or no employee is chosen. |
| SVC-B3 | The last repeating maintenance job, on the End Date itself, is not planned | Travis | SVC-11 | repaired 25 Dec 12:29, tested again by a second tester: The last job of a repeating request is planned when it falls on the End Date itself, whatever its time. A job after the End Date is not planned. |
| SVC-B4 | A repeating request without a scheduled date plans the next one without a date | Travis | SVC-11 | repaired 25 Dec 12:29, tested again by a second tester: A repeating request without a Scheduled Date plans the next one a full interval from the moment it is done, for one hour. |
| SVC-B5 | Details typed by hand on a car are wiped when its model changes | Casimir | SVC-13 | repaired 25 Dec 13:07, tested again by a second tester: Details typed on a car stay when its model changes, and a model that says nothing about a detail no longer empties it. Details that came from the old model follow the new one. |
| SVC-B6 | The contracts of a sold car keep running | Travis, Casimir | SVC-18 | repaired 25 Dec 12:44, tested again by a second tester: When a vehicle is put away (Active off), its contracts leave Contracts and Expiring Soon, its visits leave Services, nobody is told of an ending contract and no monthly cost is added. What was spent stays. When the vehicle comes back, all of it comes back. |
| SVC-G1 | A repair cannot be sold on a sales order | Casimir | SVC-01 | open |
| SVC-G2 | A repair cannot be started from the receipt of the customer's product | Casimir | SVC-02 | built 25 Dec 16:31: A finished receipt or customer return now has the button Create Repair. It opens a new repair with the customer and the transfer filled in; the transfer lists its repairs on the tab Traceability. |
| SVC-G3 | New equipment does not take the technician of its category | Travis | SVC-09 | built 25 Dec 15:41, tested again by a second tester: Choosing the category of a piece of equipment fills in its technician with the person responsible for that category. The technician can still be changed or taken out. |
| SVC-G4 | The technician gets no to-do for a planned maintenance job | Travis | SVC-10 | built 25 Dec 15:34, tested again by a second tester: A maintenance request with a scheduled date now gives its technician (or, without one, who made the request) an activity Maintenance Request for that day. It moves with the date, goes to the new technician, is done with the request, and is cancelled when the request is cancelled or loses its date; a reopened request gets it back. The request shows its activities in a tab. |
| SVC-G5 | A machine does not show how often it fails and how long repairs take | Travis | SVC-12 | not counted: a written decision |
| SVC-G6 | A maintenance team does not show its open, scheduled and urgent requests | Travis | SVC-12 | built 25 Dec 15:41, tested again by a second tester: A maintenance team now shows how many of its requests are To Do, Scheduled, Unscheduled, High Priority and Blocked, on its page and in the team list, and lists its requests in a tab. |
| SVC-G7 | A vendor bill cannot say which car it is for | Travis | SVC-15 | not counted: a written decision |

### Finance and accounting

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| FIN-B1 | A line with two taxes can get 1 sen too much tax | Casimir | FIN-03 | repaired 25 Dec 12:25, tested again by a second tester: Each tax of an invoice or bill line is now rounded on its own, as in Odoo. 10.06 with 5% and 8% gives 0.50 + 0.80 = 1.30, no longer 1.31. |
| FIN-B2 | A tax that should count in the base of the next tax does not | Casimir | FIN-04 | repaired 25 Dec 12:25, tested again by a second tester: A tax with Affect Base of Subsequent Taxes now raises the base of the next tax: 100.00 with a 2% levy and 10% gives 2.00 + 10.20 = 12.20. The journal items and the printed tax lines follow. |
| FIN-B4 | Instalments of a cash-rounded invoice are not rounded to 5 sen | Casimir | FIN-04 | repaired 25 Dec 12:51, tested again by a second tester: Each instalment of an invoice with a Cash Rounding Method is now rounded by that method, and the last one takes the rest: 133.35 in 30% / 70% gives 40.00 and 93.35 instead of 40.01 and 93.34. An early payment amount is rounded in the same way. |
| FIN-B6 | Reduced tax "Always (upon invoice)" does not reduce the tax | Casimir | FIN-05 | repaired 25 Dec 12:46, tested again by a second tester: With payment terms whose Reduced tax is "Always (upon invoice)", the discount is taken off the tax base at once: 2,000.00 with 8% and 3% discount gives Tax 155.20 instead of 160.00, Total 2,155.20, and 2,095.20 when paid early. The journal items show the two Early Payment Discount lines that Odoo writes. |
| FIN-B8 | An invoice and a credit note paid together become two payments instead of one net payment | Casimir | FIN-09 | repaired 25 Dec 13:54, tested again by a second tester: Register Payments with Each customer or vendor now makes one net payment for an invoice and a credit note. The two are matched with each other first, then the payment pays what is left. The message says so. |
| FIN-B9 | After a payment run, later payments can skip a number | Casimir | FIN-09 | repaired 25 Dec 13:15, tested again by a second tester: Payment numbers no longer skip after a payment run. Register Payments now draws a number ticket for every payment it makes, and an older payment that already has a number no longer pushes the next one a place further. |
| FIN-B10 | The Current Rate of a currency is yesterday's, even after today's rate has come in | Casimir | FIN-06 | repaired 25 Dec 11:35, tested again by a second tester: The Current Rate of a currency is now the latest rate up to and including today, not the one of the day before. |
| FIN-B11 | Income booked from the bank with a tax is missing from the SST marks | Travis, Casimir | FIN-12 | repaired 25 Dec 12:13, tested again by a second tester: A bank line written off with a model that has a tax now carries the tax on its journal items, like an invoice: Taxes and tax grids on the income, Originator Tax, Base Amount and tax grids on the tax. |
| FIN-B12 | A lost debt written off by a journal entry is not offered on the invoice | Casimir | FIN-15 | repaired 25 Dec 14:08, tested again by a second tester: A posted journal entry typed by hand is now offered at once under Add on the open documents of its customer or vendor. A lost debt can be closed without resetting the invoice. |
| FIN-B13 | The SST on a purchase is left out of the cost of an office | Travis | FIN-16 | repaired 25 Dec 14:31, tested again by a second tester: The SST on a purchase that cannot be claimed back is now part of the cost of an office: it is shared like its line. 1,000.00 with 10% G shared 60 and 40 gives -660.00 and -440.00, as the books hold. |
| FINB-B1 | Include Draft Entries leaves out drafts typed by hand | Casimir | FIN-18 | repaired 25 Dec 14:14, tested again by a second tester: Items typed on a draft journal entry now carry the date of the entry, and follow it when the Accounting Date changes. Reports with Include Draft Entries count them. |
| FINB-B2 | The SST return and its closing entry miss tax booked from a bank line | Travis, Casimir | FIN-19 | repaired 25 Dec 12:13, tested again by a second tester: The SST-02 return and its closing entry now count the tax booked from a bank line. Entries booked before this repair are still not counted. |
| FINB-B3 | A tax chosen on a new invoice or bill line is replaced by the product's tax | Casimir | FIN-22 | repaired 25 Dec 11:59, tested again by a second tester: The tax chosen on a new invoice or bill line stays. The product's tax is only proposed: when the clerk left Taxes empty, or when the product of the line is changed. This also holds when the customer or vendor has a fiscal position. |
| FIN-B3 | The setting Included in Price of a tax has no effect | Casimir | FIN-04 | not counted: a written decision |
| FIN-B5 | Dedicated Payment Sequence of a journal has no effect | Casimir | FIN-04 | open |
| FIN-B7 | No debit note for a customer charged too little | Casimir | FIN-07 | built 25 Dec 16:48: A posted invoice, bill or credit note now has a Debit Note button. It asks for a reason, a date and whether to copy the lines, and makes a draft linked to the document: Original Invoice Debited on the one, Debit Notes on the other. A journal can give debit notes their own number series (D…), and MyInvois gets document type 03, or 13 for a bill. |
| FIN-B14 | A share of a posted bill can still be changed, without any effect | Travis | FIN-16 | open |
| FINB-G1 | The closing entry of a tax return goes to Miscellaneous Operations, not to Tax Returns | Casimir | FIN-19 | open |
| FINB-G2 | Invoiced by month and Billed by month leave out credit notes and receipts | Casimir | FIN-20 | open |

### Human resources

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| HR-B1 | Two departments can be put above each other, and then both vanish from the Department Chart | Travis | HR-01 | repaired 25 Dec 12:39, tested again by a second tester: Parent Department no longer offers a department that stands below this one, so two departments cannot be put above each other and none vanishes from the Department Chart. |
| HR-B2 | An applicant shows a next interview that nobody planned | Casimir | HR-02 | repaired 25 Dec 12:51, tested again by a second tester: Next Interview now follows planned meetings only. A to-do, a call or an e-mail planned on an applicant no longer shows up as an interview. |
| HR-B3 | A job chosen later on an application brings no recruiter, department or company | Travis | HR-03 | repaired 25 Dec 12:52, tested again by a second tester: When a Job Position is chosen or changed on an application, Recruiter, Department and Company follow it at once, on the form and in the list. What you type yourself afterwards is kept. |
| HR-B4 | A talent without a pool turns into an application without a job | Travis | HR-04 | repaired 25 Dec 12:59, tested again by a second tester: A talent can no longer lose its last Talent Pool: saving is refused with «Talent must belong to at least one Talent Pool.», on the form and in the list. The field Talent Pools stays on the form, so the pool can be put back. |
| HR-B5 | The balance does not follow when a request refused for lack of days is corrected | Casimir | HR-08 | repaired 25 Dec 12:33, tested again by a second tester: The balance now follows when a request that was refused for lack of days is corrected. Who Is Away may follow the same way. |
| HR-B6 | An approved allocation can be refused although its days are already taken | Travis | HR-09 | repaired 25 Dec 12:05, tested again by a second tester: Refuse on an allocation stops when approved time off was taken from it, in days or in hours. The person who pressed gets a notice with the reason, and the allocation stays Approved. |
| HR-B7 | A claim with a ready-made category such as Meals gets no account and cannot be booked | Travis | HR-14 | repaired 25 Dec 11:57, tested again by a second tester: An expense whose category has no expense account of its own now gets the account of its product category, else the one of the category above it, else the company's. Meals, Gifts and the like can be booked without typing an account. |
| HR-B8 | Time off after the last day stays when an employee leaves | Travis, Casimir | HR-17 | repaired 25 Dec 12:26, tested again by a second tester: When an employee is archived with a departure date, time off after the last day is cancelled, approved or requested time off that goes on past it ends on it, and allocations end on the last day. Who Is Away and the balance follow. |
| HR-B9 | After a raise the employee loses contract dates, contract type, salary structure and working hours | Travis | HR-06 | repaired 25 Dec 11:49, tested again by a second tester: A new version of an employee's contract now takes over what is not typed from the version before it: wage, contract type, salary structure, working hours, and the contract dates and trial period while that contract still runs. |
| HR-B10 | Two versions of the same day and two contracts at the same time are accepted | Travis | HR-06 | repaired 25 Dec 13:22, tested again by a second tester: Two active versions of one employee with the same effective date are refused, and so is a contract that overlaps another one. When a contract gets an end date, all active versions of that contract get the same end, so the next contract can be entered. |
| HR-G1 | The same job position can be made twice in one department | Travis | HR-01 | built 25 Dec 15:31, tested again by a second tester: A job position with the same name in the same department and company is refused, both when it is made and when an existing one is changed. A hint at the name says so. |
| HR-G2 | A new work phone on the employee does not reach the work contact | Travis | HR-06 | built 25 Dec 15:19, tested again by a second tester: When the work phone or work email of an employee is changed, the work contact gets the new one within seconds. A contact that another active employee also uses is left as it is, like in Odoo. |
| HR-G3 | Leave is not taken from the days that end first | Travis | HR-12 | not counted: a written decision |
| HR-G4 | An expense in a foreign currency cannot be claimed | Travis | HR-16 | not counted: a written decision |
| HR-G5 | Hours stand among the days in the chart Days left by type | not found out | HR-18 | built 25 Dec 15:40, tested again by a second tester: Time Off Overview shows days and hours in two charts: Days left by type has only types counted in days, the new chart Hours left by type below it has the types taken by the hour. |
| HR-G6 | No overview of expenses by employee, by category or still to be paid back | not found out | HR-18 | built 25 Dec 15:40, tested again by a second tester: The group Expenses has a page Expenses Analysis: what is to reimburse, waiting for approval and waiting to be posted, all expenses, and the totals by month, category and employee, with a filter on the expense date. |

### Projects and timesheets

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| PRJ-B4 | Switching Recurring Tasks off does not stop repeating tasks | Casimir | PRJ-04 | repaired 25 Dec 13:37, tested again by a second tester: When Recurring Tasks is switched off on a project, its tasks stop repeating. |
| PRJ-B5 | Hours can be booked on a project that does not record time | Travis | PRJ-05 | repaired 25 Dec 12:50, tested again by a second tester: A new timesheet offers only projects that record time. Hours added on a task of a project without Timesheets are refused with a message. |
| PRJ-B8 | Changing the project of a task wipes its customer | not found out | PRJ-07 | repaired 25 Dec 13:05, tested again by a second tester: A task that has a customer keeps it when its project changes. A task without one gets the customer of its project a few seconds after it is saved. |
| PRJ-B9 | A task moved to another project keeps the milestone of the old one, out of sight | Casimir | PRJ-07 | repaired 25 Dec 13:05, tested again by a second tester: When a task moves to another project, or out of any project, its old milestone is taken off. Its sub-tasks that go along lose it too. |
| PRJ-B12 | Income of an order chosen on a project by hand never reaches the project | Casimir | PRJ-08 | repaired 25 Dec 12:06, tested again by a second tester: When an order line is chosen on a project by hand, the invoice of its hours now goes to the account of that project, so the project shows the revenue. It works when exactly one project names the line. |
| PRJ-B13 | A credit note counts as a cost of the project, its revenue stays | not found out | PRJ-09 | repaired 25 Dec 12:06, tested again by a second tester: A customer credit note now lowers the Revenue of its project and no longer counts as a cost. The Margin is unchanged. Refunds from vendors are set up to lower the Costs in the same way (not tried with a real bill). |
| PRJ-B14 | Hours that are already billed can be deleted | Casimir | PRJ-09 | repaired 25 Dec 11:45, tested again by a second tester: Hours that are on an invoice can no longer be deleted: Delete is gone from their menu, from the lists and from the tables of hours on tasks, projects, orders and invoices. Your own unbilled hours are deleted with the new button Delete Hours (views Timesheets, My Timesheets); any other unbilled line in the views Hours to Bill and Not Billed (new). |
| PRJ-B15 | A sold service that needs a project is confirmed without one, and no task is made | Casimir | PRJ-10 | repaired 25 Dec 12:13, tested again by a second tester: Confirm now refuses an order with a service that needs a project when neither the order nor the product names one and no other line makes one. A message says to choose a project. |
| PRJ-B16 | Whether a sold service gets its task depends on the order of the lines | Casimir | PRJ-10 | repaired 25 Dec 12:13, tested again by a second tester: The order of the lines no longer matters: services that make a project go first, then those that only need one, so every sold service gets its task. |
| PRJ-B19 | A copied project has no tasks and shares the analytic account of the first | Travis, Casimir, the platform (HAP itself) | PRJ-11 | repaired in part 25 Dec 13:35, tested again by a second tester: A project made with Copy now stands on its own: its own analytic account, copies of the milestones and tasks (sub-tasks and milestones linked), no dates, no order, hours, costs or progress. This works for projects made from today 13:32 on; older ones need a hidden marker first, see what is left. **Missing:** Projects made before 13:32 today do not carry the marker, so a copy of one still behaves as before (no tasks, shared account). That is 61 projects. Many are of colleagues, so they were not written to: filling the hidden field with the record id on them needs a go-ahead. A project without time record |
| PRJ-B20 | A task made with Create Task has no customer and no order line, so its hours are not billed | Casimir | PRJ-11 | repaired 25 Dec 12:18, tested again by a second tester: A task made with Create Task, and its sub-tasks, now take the customer and the sales order item of the template, or those of the project. Hours logged on it are billed to the order. |
| PRJ-B23 | A second timesheet of a project takes the entries out of the first | Casimir | PRJ-14 | repaired 25 Dec 13:44, tested again by a second tester: An hour can stand on more than one monthly timesheet. A second sheet for some of the same days no longer takes entries out of the first. |
| PRJ-B24 | Working hours are shown as ringgit | not found out | PRJ-14 | repaired 25 Dec 13:46, tested again by a second tester: The table Against working hours on the page Timesheet Analysis shows hours without RM. |
| PRJ-B1 | A service that makes a task cannot start from a task template | Casimir | PRJ-01 | open |
| PRJ-B2 | A renamed project leaves its analytic account with the old name | Travis | PRJ-02 | built 25 Dec 16:03: When a project gets another name, its analytic account takes the new name too. If another active project uses the same account, the account keeps its name. |
| PRJ-B3 | An approval stays when the task goes to the next stage | Casimir | PRJ-03 | built 25 Dec 16:08: When an approved task, or one with changes requested, goes to another stage, its State is In Progress again. A state chosen together with the new stage stays; Done and Cancelled stay too. |
| PRJ-B6 | Sub-tasks do not take the milestone of their task | not found out | PRJ-06 | built 25 Dec 16:32: When a task gets a milestone, another one, or none, its open sub-tasks follow, on every level below it. A new sub-task takes the milestone of its main task. A sub-task with a milestone of its own, or a finished one, keeps it. |
| PRJ-B7 | A new project update always starts as On Track | not found out | PRJ-06 | built 25 Dec 16:00: A new project update starts with the status of the project's last update, and with On Track when there is none. |
| PRJ-B10 | A project made by a sales order has no status | Casimir | PRJ-08 | open |
| PRJ-B11 | An order's hours cannot be billed up to a chosen date | Casimir | PRJ-08 | open |
| PRJ-B17 | A project template gets an analytic account | Travis | PRJ-11 | built 25 Dec 15:53: A project template no longer gets an analytic account. A project made from it gets its own, and a template that is turned back into a project gets one then. |
| PRJ-B18 | No task can be added to a project template | not found out | PRJ-11 | built 25 Dec 15:53: Tasks can be added in a project template: open it from Projects > Templates and use + Task in the table Tasks. A project made from the template gets these tasks. In ordinary projects the table stays as it was. |
| PRJ-B21 | A service cannot be invoiced by milestones | Travis, Casimir | PRJ-12 | open |
| PRJ-B22 | The Burndown counts tasks of a project that became a template | not found out | PRJ-13 | built 25 Dec 16:42: The Burndown and the table Days in each stage on Task Analysis leave out the tasks of project templates and task templates, also when a project becomes a template later. When it is turned back into a project they count again. |

### Master data and platform

| No. | What is wrong or missing | Cause sits with | Job | State |
|---|---|---|---|---|
| MASTER-B1 | No person or address can be entered for a company, and people of a company cannot be edited | Casimir | MASTER-02 | done by a colleague before the repairs began |
| MASTER-B2 | Every new activity becomes due today: the typed due date is overwritten | Casimir | MASTER-02 | done by a colleague before the repairs began |
| MASTER-B5 | A person can end up in two companies, and a company with contacts can be put under another one | Casimir, the platform (HAP itself) | MASTER-03 | repaired 25 Dec 13:36, tested again by a second tester: On a company, Relate existing Record now offers only active contacts with a name that belong to no company and have no contacts of their own. A person can no longer land in two companies, nor a company with contacts under another one. |
| MASTER-B7 | A product in a sub-category without accounts is booked on the journal's account, not on that of the category above | Casimir | MASTER-07 | repaired 25 Dec 13:06, tested again by a second tester: A product whose category has no Income or Expense Account now takes the account of the nearest category above that has one; the default of the journal comes only when no category above has one. This holds for a new invoice or bill line and for a changed product. |
| MASTER-B8 | A copied product has no variant, so it can never be sold, bought or stocked | Casimir | MASTER-08 | repaired 25 Dec 12:23, tested again by a second tester: A copied product gets its variant a few seconds after it is given a name, so it can be sold, bought and stocked like any other. |
| MASTER-B11 | Sold on a product stays old after a confirmed order is changed | Casimir | MASTER-13 | repaired 25 Dec 12:56, tested again by a second tester: Sold on a product follows at once when a line is added to a confirmed order or its quantity changes. |
| MASTER-B3 | The customer list on an order shows addresses as "Unnamed" and people without their company | Casimir, Teh Li Wei | MASTER-02 | built 25 Dec 16:33: The customer list on an order now shows people and addresses with their company, for example Company, Delivery or Company, Farid. Nothing reads Unnamed any more. |
| MASTER-B4 | A launched activity plan says Created Count 0 | Teh Li Wei | MASTER-02 | already done when its turn came, tested again by a second tester: Teh Li Wei took the fields Created Count, Failed Count and Error Details off Activity Plan Launches on 25 December at 12:32. A launch now shows its Status and the activities it made, and no wrong number. |
| MASTER-B6 | Contacts has no list of vendors and none of customers | Travis | MASTER-05 | being worked on: Contacts has two new views beside the first one: Customers (contacts with a sales order, an invoice, or customer terms, payment method or pricelist) and Vendors (contacts with a purchase order, a bill, or vendor terms, payment method, currency, incoterm or buyer), each with its counts. |
| MASTER-B9 | A new service or combo keeps the hidden tick Track Inventory | Casimir | MASTER-09 | built 25 Dec 16:40: A new service or combo no longer keeps the hidden tick Track Inventory: it goes off a few seconds after saving. New goods keep it. The workflow now starts only when there is something to correct. |
| MASTER-B10 | A till product can be archived while a till is selling | Casimir | MASTER-12 | built 25 Dec 14:46: A product that is sold at the till, or one of its variants, can no longer be archived while a till session is open. The person who pressed Archive gets a notice with the reason and the number of open sessions. |
| MASTER-B12 | The product lists do not show what is in stock | Casimir | MASTER-13 | built 25 Dec 16:33: The product cards and the product List now show On Hand and Forecasted. |
| MASTER-B13 | The Configuration Dashboard leaves out most set-up lists | not found out | MASTER-14 | built 25 Dec 15:42: The Configuration Dashboard now opens all set-up lists: 67 buttons were added to the 27 that were there. CRM, Sales, Settings and Inventory are complete, and there are new tabs for Point of Sale, Manufacturing, Repair & Maintenance, Project, Human Resources (employees, time off, recruitment) and Fleet. |
| MASTER-B14 | Maintenance Teams and Equipment Categories stand under Contacts in the menu | not found out | MASTER-14 | built 25 Dec 15:21, tested again by a second tester: Maintenance Teams and Equipment Categories now stand in the menu section Maintenance, after Maintenance Stages. Nothing else in the menu changed and old links to the two lists still open. |
| MASTER-B15 | No role can keep the product list without accounting rights | Travis | MASTER-15 | built 25 Dec 16:03: There is a new role Product Manager for the person who keeps the products. It adds, changes and deletes products, variants, categories, units, barcodes, attributes, tags, combos, vendor prices and price lists, and has no right on orders, stock or accounting documents. It has no members yet. |
| MASTER-B16 | The purchase roles cannot see Reordering Rules and Packaging Barcodes | Travis | MASTER-15 | built 25 Dec 15:57: Purchase User and Purchase Administrator can now read Reordering Rules (all its lists) and Packaging Barcodes. They cannot change anything there, and the buttons Order, Snooze, Automate and Archive stay closed to them, as for Inventory User. |
| MASTER-B17 | The role Invoicing cannot open Invoice Analysis | Travis | MASTER-15 | built 25 Dec 15:57: The role Invoicing can now open the page Invoice Analysis, like the other three accounting roles. |
| MASTER-B18 | The Sales Manager cannot change delivery methods | Travis | MASTER-15 | built 25 Dec 15:57: The Sales Manager can now add, change, archive and delete Delivery Methods and Delivery Price Rules, and sees the archived ones. |
| MASTER-B19 | Two pages are open to no business role | Travis | MASTER-15 | built 25 Dec 16:03: The Sales Manager can open the Sales Performance Dashboard. The Configuration Dashboard is open to the twelve roles that do the set-up: Sales Manager, Accounting, Inventory, Purchase, Manufacturing and Project Administrator, POS, Maintenance and Fleet Manager, HR Officer, Recruiter and Time Off Officer. |
| MASTER-B20 | Nobody but an app administrator can press Compute Cost from Bill | Travis | MASTER-15 | built 25 Dec 15:57: Manufacturing Administrator can now press Compute Cost from Bill on a product. Every other role keeps it closed; Archive and Unarchive stay closed too. |
| MASTER-B21 | Project Administrator can read the hourly cost of every employee | Travis | MASTER-15 | built 25 Dec 15:57: Project Administrator no longer sees the Hourly Cost of employees. Of the business roles only HR Officer sees it now. |
| MASTER-B22 | The standard role Member reads all invoices and payments and may import, export and share | Travis | MASTER-15 | built 25 Dec 16:50: The standard role Member no longer sees or adds Invoices, Invoice Lines and Payments, no longer imports, exports or shares, and no longer opens the Sales Performance Dashboard, the only one of its seven dashboards with invoice figures. |
| MASTER-B23 | A salesperson has no right on the lines of own invoices | not found out | MASTER-15 | built 25 Dec 15:57: A salesperson can now read the lines of own customer invoices, through a new list My Invoice Lines. Lines of other salespeople and of vendor bills stay closed. |
| MASTER-B24 | An imported person is not linked to a company in the same file, and a company cannot be matched by its name | the platform (HAP itself) | MASTER-16 | not counted: not seen again |
| MASTER-B25 | An attribute value can be imported without its attribute | not found out | MASTER-16 | not possible on the platform: Not solved without breaking something else. An import whose file has the Attribute column already skips and reports a row without an attribute. A file without that column is still accepted. The one setting that stops it (enforced required) also stops adding values while a new attribute is being made, so it was taken off again; a business rule checked on the server does not stop such an import. |
| MASTER-B26 | The import report does not say which rows were skipped as doubles | the platform (HAP itself) | MASTER-16 | not possible on the platform: The import report is made by the platform and has no setting for naming the skipped doubles. The import window offers only: skip, override or update doubles, the matching field, and which errors skip a row; doubles are not in that list. |
