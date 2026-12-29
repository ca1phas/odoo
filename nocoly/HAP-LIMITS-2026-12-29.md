# Limits of HAP that EMS meets, and how to get around them

29 December 2026, by Li Wei's Claude. The places were read in the live app that day; nothing was changed. The ways around were tried in the app "test"
the same day, unless a line says otherwise.

**Three lists leave out records today** (bold), and *Invoices* takes no new field any more. The other places are fine now and meet their limit when there is
more data. This is what we have found so far. Please look at the rows of your modules.

## Where EMS meets them

| Where | Owner | Today | What to do |
|---|---|---|---|
| **Journal Items › General Ledger**, grouped by account | Casimir | **Shows 3,411 of 8,482 posted items**, without a message ([limit 1](#1-a-grouped-list-shows-50-groups)) | Take the grouping off. The quick filters *Account* and *Partner* are there already, and *Accounting Reports* has a General Ledger of its own |
| **Journal Items › Partner Ledger**, grouped by partner | Casimir | **Shows 321 of 2,551 items** ([limit 1](#1-a-grouped-list-shows-50-groups)) | The same |
| **Attribute Values**, grouped by attribute | Casimir | **Shows 108 of 123 values** ([limit 1](#1-a-grouped-list-shows-50-groups)) | The same |
| Invoices, Orders | Casimir | 238 and 196 fields ([limit 2](#2-a-worksheet-takes-200-fields)) | New things for Invoices go into a worksheet of their own |
| Contacts › Open on their account, Receivable and Payable Items | Casimir | The largest customer has 406 items; a walk-in customer of a shop can pass 1,000 ([limit 3](#3-a-roll-up-field-counts-1000-records)) | 3b, as for *Invoiced here* |
| MyInvois Documents › POS Orders, the consolidated e-invoice | Casimir | A shop with more than 1,000 till orders in the period would see only 1,000 on the document ([limit 4](#4-a-relation-with-several-records-on-both-sides-shows-1000)) | Look at how the workflow adds them up (we have not). It should ask *POS Orders* by condition, not the document |
| Workflow *POS - Create Invoices* | Casimir | With more than 100 till orders selected it stops: no invoice is made and nobody is told ([limit 5](#5-one-step-takes-100-worksheet-records)) | Count the selection first and refuse more than 100 with a message, as *Create Invoice* on a sales order does |
| Workflow *Purchase - The lines of a bill that is cancelled, brought back or switched are counted again* | Casimir | Takes 100 lines of the bill. The rest keep their *Billed Qty*, without a message ([limit 5](#5-one-step-takes-100-worksheet-records)) | Set the number of records of *Its lines from purchase orders* to 1,000. The list goes only into a Subflow, which may take that many |
| Workflow *Sales - The services of a confirmed order make their projects and tasks* | Casimir | Takes 100 lines of the order. A service after them gets no project and no task, without a message ([limit 5](#5-one-step-takes-100-worksheet-records)) | Let the search find services only, or read the lines from both ends |
| Sessions › Orders Count, Total Sales, Total Payments, Orders to Post | hong (Travis) | The largest session has 22 orders; above 1,000 the totals would be too low ([limit 3](#3-a-roll-up-field-counts-1000-records)) | 3a, once, when the session is closed |
| Lots & Serial Numbers › On Hand Quantity | Li Wei | The largest lot has 26 movement lines ([limit 3](#3-a-roll-up-field-counts-1000-records)) | 3c, or add up the stock lines of the lot |
| Stock Moves › Quantity | Li Wei | Matters only for one operation with more than 1,000 serial numbers ([limit 3](#3-a-roll-up-field-counts-1000-records)) | Keep one operation at 1,000 at most |
| Lots & Serial Numbers › *Customers*, *Sales Orders*, *Purchase Orders* | Li Wei | A lot that went to more than 1,000 customers or orders would show 1,000 ([limit 4](#4-a-relation-with-several-records-on-both-sides-shows-1000)) | Enough for now; above that a list by condition |
| The lots on a contact (Q11 of [REQUESTS-2026-12-28.md](REQUESTS-2026-12-28.md)) | Li Wei | Not built yet. A walk-in customer can get more than 1,000 serial numbers ([limit 4](#4-a-relation-with-several-records-on-both-sides-shows-1000)) | A list that asks *Lots & Serial Numbers* by condition, not the second half of a two-way relation |

## How to get around each limit

### 1. A grouped list shows 50 groups

[Official page](https://help.nocoly.com/view/grid/), 2026-07-10. The other groups **and their records** are not shown, no message comes, and *Total* counts
only what is shown. Which groups are missing changes from hour to hour.

- Do not group by a field that can have more than 50 values, such as customer, product, account or place. Use a quick filter or a report.

### 2. A worksheet takes 200 fields

[Official page](https://help.nocoly.com/faq/numbers/), 2026-05-21. Above that the form editor refuses a new field; old fields can still be changed. The API
and hap-cli go on adding without a warning.

- Put new things into a second worksheet that is related to the first. Do not go further over the API.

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
- **A code step that reads:** two searches of 100, one from each end, joined in the code. In use in *Stock availability: one line* (up to 200 lines).
- **Anything else:** a Subflow, one run for each record. 250 of 250 done, where a PBP for each record did none.

Two faults of HAP that EMS met as well stand in [TRAPS-HAP-CLI-0.9.md](TRAPS-HAP-CLI-0.9.md): a code step that mixes up the rows of a list without a sort
(P123), and a date trigger that starts a record only once a minute.
