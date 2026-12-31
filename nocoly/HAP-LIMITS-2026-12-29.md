# Limits of HAP that EMS meets, and how to get around them

29 December 2026, by Li Wei's Claude; numbers read again, three limits added and the rows of Inventory brought up to date on 30 December; limit 2 corrected on 31 December. The places were read in the live app;
nothing was changed for this page. The ways around were tried in the app "test", unless a line says otherwise.

**One list leaves out records today** (bold), and *Invoices* and *Orders* take no new field any more. The other places are fine now and meet their limit when there is
more data. This is what we have found so far. Please look at the rows of your modules.

## Where EMS meets them

| Where | Owner | Today | What to do |
|---|---|---|---|
| Journal Items › General Ledger and Partner Ledger | Casimir | Repaired on 31 December: the grouping is off. Before, they showed 3,411 of 8,482 and 321 of 2,551 items ([limit 1](#1-a-grouped-list-shows-50-groups)) | Nothing |
| **Attribute Values**, grouped by attribute | Casimir | **Shows 108 of 123 values** ([limit 1](#1-a-grouped-list-shows-50-groups)) | Take the grouping off |
| Invoices, Orders | Casimir | **Both forms are full:** the editor counts 253 and 205 of 200 on 31 December. Our numbers of 30 December (247 and 197) left out sections, tabs and remarks, but the editor counts them ([limit 2](#2-a-worksheet-takes-200-fields)) | For the time being a new field goes in over the API, only when something uses it (Li Wei, 31 December); or a worksheet of its own |
| Contacts › Open on their account, Receivable and Payable Items | Casimir | The largest customer has 406 items; a walk-in customer of a shop can pass 1,000 ([limit 3](#3-a-roll-up-field-counts-1000-records)) | 3b, as for *Invoiced here* |
| MyInvois Documents › POS Orders, the consolidated e-invoice | Casimir | A shop with more than 1,000 till orders in the period would see only 1,000 on the document ([limit 4](#4-a-relation-with-several-records-on-both-sides-shows-1000)) | Look at how the workflow adds them up (we have not). It should ask *POS Orders* by condition, not the document |
| Workflow *POS - Create Invoices* | Casimir | With more than 100 till orders selected it stops: no invoice is made and nobody is told ([limit 5](#5-one-step-takes-100-worksheet-records)) | Count the selection first and refuse more than 100 with a message, as *Merge* on Batch Transfers does |
| Workflow *Purchase - The lines of a bill that is cancelled, brought back or switched are counted again* | Casimir | Takes 100 lines of the bill. The rest keep their *Billed Qty*, without a message ([limit 5](#5-one-step-takes-100-worksheet-records)) | Set the number of records of *Its lines from purchase orders* to 1,000. The list goes only into a Subflow, which may take that many |
| Workflow *Sales - The services of a confirmed order make their projects and tasks* | Casimir | Takes 100 lines of the order. A service after them gets no project and no task, without a message ([limit 5](#5-one-step-takes-100-worksheet-records)) | Let the search find services only, or read the lines from both ends |
| Sessions › Orders Count, Total Sales, Total Payments, Orders to Post | hong (Travis) | The largest session has 22 orders; above 1,000 the totals would be too low ([limit 3](#3-a-roll-up-field-counts-1000-records)) | 3a, once, when the session is closed |
| Lots & Serial Numbers › On Hand Quantity | Li Wei | The largest lot has 26 movement lines ([limit 3](#3-a-roll-up-field-counts-1000-records)) | 3c, or add up the stock lines of the lot |
| Stock Moves › Quantity | Li Wei | Matters only for one operation with more than 1,000 serial numbers ([limit 3](#3-a-roll-up-field-counts-1000-records)) | Keep one operation at 1,000 at most |
| Lots & Serial Numbers › *Customers*, *Sales Orders*, *Purchase Orders* | Li Wei | A lot that went to more than 1,000 customers or orders would show 1,000 ([limit 4](#4-a-relation-with-several-records-on-both-sides-shows-1000)) | Enough for now; above that a list by condition |
| The lots on a contact (Q11 of [REQUESTS-2026-12-28.md](REQUESTS-2026-12-28.md)) | Li Wei | Fine, although a walk-in customer can get more than 1,000 serial numbers ([limit 4](#4-a-relation-with-several-records-on-both-sides-shows-1000)) | Built that way on 30 December: a *Query Records* field asks *Lots & Serial Numbers* by condition |
| **Buttons that run once for all ticked records** and read or change them in one step: 20 buttons on Orders, POS Orders, Purchase Orders, Invoices, Payments, Bank Transactions and MyInvois Documents, for example *Confirm*, and *Archive* and *Unarchive* in 15 worksheets, for example Contacts and Products | Casimir, hong (Travis) | Read in the workflows, not tried on each: with more than 100 ticked records the run stops, nothing is changed and nobody is told ([limit 5](#5-one-step-takes-100-worksheet-records)). In many of them it is one of the first steps that stops, *The moment of this press*, although the later steps may take more. The whole list is a row of 30 December in [CLAIMS.md](CLAIMS.md) | Count first. Then refuse more than 100 with a message, or hand the ticked records to a Subflow: point 27 of *What another builder needs to know* in [INVENTORY-2026-12-16.md](INVENTORY-2026-12-16.md). Done in Inventory on 30 December |
| *Validate* on Transfers | Li Wei | One queue for each warehouse since 30 December; before, it was one for the whole app. Half of the transfers take 11 seconds or less, but one with 1,000 lines takes six to seven minutes, and the others of its warehouse wait ([limit 10](#10-a-workflow-that-runs-one-at-a-time-makes-everybody-wait)) | Nothing now. Working out a long transfer in one go would take about three minutes: a plan for later, optional |
| **The copy of EMS for a customer** (*Export App* with records) | All | EMS held about 158,000 records on 30 December, nearly all of them tests, and every test adds more. *Stock Move Lines* (20,207), *Stock Ledger* (16,422), *Stock Moves* (14,485) and *Stock* (14,316) are too large alone ([limit 6](#6-a-copy-of-the-app-takes-10000-records-of-a-worksheet)) | Take master data only, and type the number for each worksheet |
| Workflows that start when a record is added or changed: about 680 of 1,489 | All | Each one waits 5 seconds, so a chain of three takes 15 or more ([limit 7](#7-a-workflow-that-a-record-starts-waits-5-seconds)) | Subflow or button in place of a chain |
| The 12 workflows that e-mail a customer, vendor, driver or applicant, for example *Send one invoice*, *Purchase - Send PO*, *Sales - Send a pro-forma invoice* and the delivery e-mail (still switched off) | All | More than 10 documents to one address within an hour, for example the invoices at the end of a month ([limit 8](#8-one-address-gets-10-e-mails-an-hour)) | One e-mail for several documents, or spread them |
| Indexes | All | Far from the limit: States, Job Positions, Taxes, Payment Methods, Lots & Serial Numbers and Storage Capacity Lines have one each, all against double records ([limit 9](#9-a-worksheet-takes-5-indexes)) | Keep the others for large worksheets that get slow |

## How to get around each limit

### 1. A grouped list shows 50 groups

[Official page](https://help.nocoly.com/view/grid/), 2026-07-10. The other groups **and their records** are not shown, no message comes, and *Total* counts
only what is shown. Which groups are missing changes from hour to hour.

- Do not group by a field that can have more than 50 values, such as customer, product, account or place. Use a quick filter or a report.

### 2. A worksheet takes 200 fields

[Official page](https://help.nocoly.com/faq/numbers/), 2026-05-21. Above that the form editor refuses a new field; old fields can still be changed. The API
and hap-cli go on adding without a warning.

**Corrected on 31 December: sections, tabs, remarks and hidden fields count too.** The page [Create and edit a worksheet](https://help.nocoly.com/worksheet/create-edit/)
says that sections and remarks do not, but the form editor counts them: *Transfers* shows 151/200 with 142 fields, 3 sections and 6 tabs. The number stands
beside *Form Design* in the editor.

- Put new things into a second worksheet that is related to the first.
- **For the time being in EMS (Li Wei, 31 December):** when a form is full, a field may go in over the API or hap-cli, but only a field that something uses. Tried in
  the app "test" with 205 fields: the fields beyond 200 take and keep values, a condition finds them, and a copy of the worksheet keeps all of them. Moving the whole app to another
  organization is not tried: count these worksheets there first ([TRANSFER-TO-CUSTOMER.md](TRANSFER-TO-CUSTOMER.md)). 200 stays the official limit.

### 3. A roll-up field counts 1,000 records

[Official page](https://help.nocoly.com/faq/numbers/), 2026-05-21. It counts the first 1,000 related records; later ones no longer change it, and no message
comes. The refresh icon gives the right figure, until the next change. The vendor says this is by design.

- **3a.** A roll-up *step* in a workflow adds up the worksheet by condition and writes the result into a number field. Right with 1,101 lines, where the
  field was wrong.
- **3b.** The live roll-up, a count, and a second figure that is worked out every hour once there are many. In use in Chart of Accounts, Analytic
  Accounts, Projects and Contacts.
- **3c.** Fold the old lines into one opening quantity. In use in Stock.
- The step [*Calibrate*](https://help.nocoly.com/workflow/node-calibrate/) alone is not enough: the next new line puts the wrong figure back, so it has to run after
  each change.

### 4. A relation with several records on both sides shows 1,000

[Mingdao page, Chinese](https://help.mingdao.com/worksheet/control-relationship), 2026-12-23; the Nocoly pages still say "no limit". The newest related records are
missing on that record. The other side still has all of them.

- Ask the other worksheet by condition: a *Query Records* field, or a list opened by a button.
- Or a [worksheet in between](https://help.mingdao.com/worksheet/associations) with one record of each side in every line (the official way, not tried by us).

### 5. One step takes 100 worksheet records

[Official page](https://help.nocoly.com/workflow/node-get-multiple-data/), 2026-04-19. This counts for Add, Update and Delete Record, for a Code Block and for the
parameters of a PBP. With more records the run stops and nothing is written. When the search itself is set to 100 records, the run goes on and leaves out the
rest, without a message.

- **Change or delete:** *Query and batch update / delete*. It takes 1,000, leaves out the rest and still says *Completed*. For more, put it into a
  *Loop a Specified Number of Times* (start 1, step 1000, end = the count from a roll-up step); its condition must leave out what is done already.
  All 2,500 done in three rounds.
- **Add:** a code step builds the rows and one Add Record step writes them. Rows from code or from an API are not held to 100: 3,000 written in one run.
- **A code step that reads:** two searches of 100, one from each end, joined in the code. In use in *Stock availability: one line* (up to 200 lines). For more, searches of 100 one after the other: the second takes the first 100
  that are not in the first, and so on, each set to *Direct access*. In use for labels of up to 1,000 lines.
- **Ticked records of a button that runs once for all of them:** above 100, a step that changes them stops the run. So does a search for "Record ID is one of the ticked records" whose result is changed or read by a code step, and a code step
  that reads them itself, also one that only guards against a double click (80 right, 101 not). Two things take more: the step *Record count*, and a Subflow over the ticked records (1,000 in 5 seconds).
- **Anything else:** a Subflow, one run for each record. 250 of 250 done, where a PBP for each record did none.

### 6. A copy of the app takes 10,000 records of a worksheet

[Official page](https://help.nocoly.com/application/import-export/), 2026-07-07. An app takes 50,000 records in all with it. With the option that shares the number
out evenly, each worksheet gets 100,000 divided by the number of worksheets, which is 454 for EMS. Not tried by us.

- Take master data only; tests and demos stay here ([TRANSFER-TO-CUSTOMER.md](TRANSFER-TO-CUSTOMER.md), section 4).
- Choose *Customize the number of records to export* and type the number for each worksheet. Shared out evenly, *States* (2,131) and *MSIC Codes* (1,174) would
  arrive incomplete.
- More than 10,000 of one worksheet: Excel import (20,000 rows a file) or the API (1,000 a request).
- After the import compare the number of records of each worksheet with EMS.

### 7. A workflow that a record starts waits 5 seconds

[Official page](https://help.nocoly.com/worksheet/submit-form/), 2026-05-08, section 8; more on the [Mingdao page, Chinese](https://help.mingdao.com/workflow/trigger-by-worksheet/),
2026-11-17. When the record changes again within the wait, the wait starts over. In a chain every link adds its own 5 seconds (measured on 10 December: 5 to 6).

- Let the later work run as a Subflow of the first workflow, or start it from a button. Both start in the same second.
- Records made with the *Create* button can start theirs at once: form setting *Trigger Workflow Immediately After Submission*. Not for imports, workflows or
  the API. Not tried by us.

### 8. One address gets 10 e-mails an hour

[Official page](https://help.nocoly.com/workflow/node-send-email/), 2026-06-24. The e-mail provider may block the rest. We have not tried whether the run then says so.

- One e-mail for several documents; its files may have 50 MB together.
- Or spread them: a timed workflow that sends at most 10 an hour to one address, and a field that says what has been sent.
- For our own people use the notice in the app.

### 9. A worksheet takes 5 indexes

[Official page](https://help.nocoly.com/worksheet/index-acceleration/), 2026-07-15. One of the five may be a text index. A unique index against double records counts as well.
The page speaks of tens of thousands of records before an index is needed.

- Put one on the fields that the slowest searches filter by. One index takes one option or relation field at most ([BUILDING.md](BUILDING.md), *Unique index*).

### 10. A workflow that runs one at a time makes everybody wait

[Official page](https://help.nocoly.com/workflow/configuration/), 2026-09-04. *Strictly Sequential* keeps two people from changing the same stock at the same moment, but it is one queue for the whole app.

- *Strict Serial Execution by Partition* keeps one queue for each value of a field of the record, for example its warehouse. Two transfers each of two warehouses: 14 seconds instead of 25, and inside one warehouse still one after
  the other.
- In use for *Validate* since 30 December. A run that another workflow starts as a Subflow does not stand in the queue.
- The field must be a relation field on the record itself. The API also takes a look-up field, and from then on no press starts anything.
- A button that runs once for all ticked records cannot have this setting; one run for each record can.

### 11. About ten Subflows run at the same time

Measured in EMS on 30 December, not on an official page. More Subflows at once do not make a long job faster, and they slow the others down: while ten of them worked on one batch, the *Validate* of another person took 15 seconds
instead of 9.

- Make the lines in slices of 100 in one step each, not one Subflow for each line.

The 100 worksheets of the Standard plan are no obstacle: we go to the Professional plan, which has no limit
([page](https://help.nocoly.com/purchase/version-comparison/), 2026-10-13; Li Wei, 29 December).

Two faults of HAP that EMS met as well stand in [TRAPS-HAP-CLI-0.9.md](TRAPS-HAP-CLI-0.9.md): a code step that mixes up the rows of a list without a sort
(P123), and a date trigger that starts a record only once a minute.
