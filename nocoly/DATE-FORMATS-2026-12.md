# Date formats

**Rule since 25 December 2026 (Travis): every date in EMS is shown in English as DD/MM/YYYY, every date with a time as
DD/MM/YYYY hh:mm:ss AM/PM.** It replaces the rule of 15 December (2026-12-15, HH:mm), whose record stands below.

| Field | `showformat` | `showtype` | `hour12` | Shows |
|---|---|---|---|---|
| Date (15) | `DD/MM/YYYY#EN#` | `3` | | 25/12/2026 |
| Date & Time (16) | `DD/MM/YYYY#EN#` | `6` | `1` | 25/12/2026 06:30:15 PM |
| Roll-up (37) that gives a date | as its kind | as its kind | as its kind | right in lists and on cards; the *form* ignores it, so a function field stands there |
| Look-up (30) of a date | none | | | takes the form of its source |
| Date axis of a chart | `xaxes.showFormat` = `3` | | | 25/12/2026, a month 12/2026 |

`#EN#` keeps AM and PM in English when somebody uses HAP in Chinese. Stored values did not change: the API still gives 2026-12-25
and 2026-12-25 18:30:15. How an Excel export writes them was not checked.

**A new date field:** `python3 nocoly/build/date_formats.py fields "<Worksheet>"` puts it right, `… check` shows what is not in
this form, `… charts` does the charts. Checked on 25 Dec, 21:35: 235 date fields on 78 worksheets and 616 charts, none left.

## 25 December 2026 · what was changed

| What | How many | Where |
|---|---:|---|
| Date and Date & Time fields | 221 on 77 worksheets | one save per worksheet, pinned to the version read; every other field compared before and after |
| Charts with a date axis | 227 of 616 | only `xaxes.showFormat`, 4 to 3 |
| Printed dates | 6 formulas | Orders *Printed expiration*; Invoices *Printed due date*; Purchase Orders *Printed date, arrival, ship date*; Manufacturing Orders *Printed date* |
| Stored print texts of invoices | 199 records | *Printed payments* and *Printed instalments*: "Paid on 2026-12-25" became "Paid on 25/12/2026" |
| Dates inside sentences | 14 workflows | see the list below |
| Own screens | 5 | Terminal Cashier Screen, Daily Sales Report, Sales Details, Product Availability, Scan Screen; also the Operation Deck |
| System times in lists | 3 | *Created On* in Lots & Serial Numbers and Label Prints is a function field now (`DATEADD($ctime$,"+0m",2)`); *Next Activity Deadline* on Leads stands beside its hidden roll-up |

Workflows whose text changed: *POS Sub - Is this session open too long?*, *Purchase - Send PO*, *Purchase - Send Reminder*, *Time
Off: a new request is counted, checked and routed*, *Invoicing - The other lock dates are checked*, *Invoicing Sub - Make a
statement of account*, *Timesheets - Work out a monthly timesheet*, *Test Connection*, *Invoicing Sub - What a document's print says
of its payments*, *Notify Activity Assignee*, *Notify Activity Reassignment*, *Invoicing - Make the closing entry of a tax return*,
*Bank Statements: a statement takes its place in the journal*, *Bank Statements - Load File*. *Invoicing - Move to Another Period*
changed too, because it stumbled over the new form. Names of documents made before keep their text ("UBNK Statement 2026-12-25").

## What was tested

- **Workflows read the fields differently now** (`BUILDING.md` › *Dates*), so all 138 code steps that receive a date were run outside
  the app with both forms, 55,200 comparisons: 5 differ, none of them harmfully. The engine's own steps (count, compare, add, difference,
  functions) gave the same in 12 pairs, copying a date between fields was right in 6 combinations, a start by date fired.
- **1,216 workflows** were read after the change: no failed run between 20:45 and 22:04.
- **23 business rules compare dates**; tried in the browser with a date (Projects) and a time (Maintenance Requests): the wrong value is
  refused with its message, the right one is saved.
- 33 worksheets and all 27 pages opened in the browser; an order, a purchase order and two invoices printed; the till, the reports
  and the scan screen opened; the 16 pages of the Operation Deck, 828 screens, without a fault.

## What cannot be changed, and what to know

- **HAP's own lines** keep HAP's form: "Today 18:11 … updated" above a record, the log, comments, messages.
- **Typing a time by hand:** type only `P` or `A`, HAP adds the M itself. `PM` typed out becomes `PMM` and the old value comes back
  without a word; so does a time without seconds or in 24 hours. Pasting the whole text, or choosing in the calendar, works.
- A longer time can be cut off on a narrow board card.
- To go back: `date_formats.py` keeps every worksheet's fields in `build/backups/`; the copies of 25 Dec stand in the branch
  `ems-settings-backup-2026-12-25`, the workflow versions before the change in `artifacts/ems-user-flow-test/repairs.json` (finding `DATES`).

---

# The earlier rule — 15 Dec 2026 (replaced on 25 Dec)

**Goal (owner, 15 Dec 2026):** every Date and Date & Time field in EMS shows dates as 2026-12-15. Date & Time
fields keep the time as HH:mm.

| Field type | `advancedSetting.showformat` | `advancedSetting.showtype` | Shows |
|---|---|---|---|
| Date (type 15) | `0` | `3` | 2026-12-15 |
| Date & Time (type 16) | `0` | `1` | 2026-12-15 14:30 |

**Done on 15 Dec 2026: all 139 date controls in EMS are at target.** 50 were changed, on 24 worksheets. Nothing
else changed. The browser check is the owner's (*Browser check* below).

Only these two keys changed, and only on type 15 and 16 controls. System fields (created, last modified, workflow
times) are not controls of a worksheet and were left alone. Everything was read and written through hap-cli 0.9.24,
profile `nocoly`: the Nocoly MCP does not return `showformat` or `showtype`.

| | Count |
|---|---:|
| Worksheets read | 144 |
| Date controls | 139 (87 Date, 52 Date & Time) |
| At target before | 89 |
| Changed | 50, on 24 worksheets |
| Skipped | 0 |
| At target after | **139** |

## 1 · Survey — read 15 Dec 2026, 10:52 (UTC+8), before any change

- **144 worksheets read** — 113 in the menu and 31 hidden from it. Every Relation and subtable target was followed;
  all of them are among the 144, so EMS has **no detached subtable** today, and none points outside EMS.
- 51 of the 144 were added after `LIVE-STATE.md`'s 19:30 read on 14 Dec (93 worksheets): the Phase 5–7 sections
  (Analytic Accounting, Manufacturing, Repair, Maintenance, Project, Employees, Time Off, Recruitment, Fleet — 49
  worksheets, built through the MCP and hap-cli on 14–15 Dec) and Maintenance Teams and Equipment Categories under
  Contacts.
- **139 date controls**: 87 Date, 52 Date & Time. **89 already at target. 50 off target, on 24 worksheets.**
- **No Date control was set to Year-Month (`4`) or Year (`5`).** There is nothing to flag of that kind.

The 50, by what they held. *Shows* is hap-cli's reading of the product's own tables — `record_defaults.py` for
showformat (`0` YYYY-MM-DD · `1` YYYY年M月D日 · `2` M/D/YYYY · `3` D/M/YYYY · `4` YYYY/MM/DD, anything else a custom
format), `record_rules.py` for showtype (`1` to the minute · `3` the day · `4` year-month · `5` year · `6` to the
second; empty means the type's default) — not a browser check.

| Before (showformat / showtype) | Type | Controls | Where | Shows |
|---|---|---:|---|---|
| `1` / `""` | Date | 33 | the Phase 5–7 sections only | the year-month-day form 2026年12月15日 |
| `1` / `""` | Date & Time | 9 | the Phase 5–7 sections, and Leads' *Closed On* | the same, with the time |
| `0` / `""` | Date | 1 | Leads' *Expected Closing* | 2026-12-15 — off only because showtype is empty |
| `MMM D, YYYY` / `3` | Date | 2 | Locations' *Last Inventory* and *Next Inventory* | a custom format: Dec 15, 2026 |
| `YYYY-MM-DD hh:mm A` / `""` | Date & Time | 4 | POS: Sessions' *Opening Date* and *Closing Date*, POS Orders' *Order Date*, POS Payments' *Payment Date* | a custom format with a 12-hour clock: 2026-12-15 02:30 PM |
| `0` / `6` | Date & Time | 1 | MyInvois Documents' *Validation Time* | with seconds: 2026-12-15 14:30:05 |

Not in scope and not changed: nine **lookups** (type 30) of a date field — seven carry no format of their own and two
(Stock Move Lines' *Lot Expiration Date* and *Lot Removal Date*) already carry `0` / `1`.

## 2 · Change — 10:56 to 10:57

One save per worksheet, **pinned to the version read with the controls**, so a save made by anyone in between would
have refused this one. For each worksheet:

1. Read the controls and their version (`common.controls_with_version`). Back them up
   (`build/backups/dateformat_<worksheet id>_pre_*.json`, not committed).
2. Set `showformat` and `showtype` on the off-target date controls only.
3. **Before saving**, build the payload exactly as hap-cli sends it — `common.relation_defaults_by_id`, then
   hap-cli's own value check and default rewrite — and compare it with what was read. Only the off-target controls,
   and only their two keys, may differ; otherwise the worksheet is not saved and goes to *Decisions for me*. A dry
   run of all 24 passed before the first save.
4. Save (`common.save_controls(ws, ctrls, version=version)`), read back, and compare control by control
   (`common.control_signature`) and key by key on the changed controls.

**All 24 passed.** Each worksheet's version went up by exactly one, so nobody else saved in between; no re-read was
needed and none was skipped. The first one, Odometer Readings, was also compared on the other read path
(`worksheet fields --raw`), every key of every control, against its backup: only the two keys moved.

## 3 · Check — re-read at 10:58

All 144 worksheets re-read: **139 date controls, 139 at target, 0 off target.** Every control of every worksheet was
compared with the survey: the 50 changed controls differ only in the two keys, and nothing else moved anywhere. The
120 worksheets not changed are at their survey version; the 24 changed ones are one higher.

## Browser check — the owner's

Not seen in a browser by this run. Open each record and look at the field.

| Kind | Field | Record | Stored value | Should show | Showed before (hap-cli's reading) |
|---|---|---|---|---|---|
| Date | Fleet › Vehicles › *Registration Date* | [TEST-35-01](https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b20395fa62994a5e39a52d9/6b20395fa62994a5e39a52dd/row/a38f9984-022d-49eb-9082-3fe33c4189c6) | 2026-12-15 | 2026-12-15 | 2026年12月15日 |
| Date & Time | Manufacturing › Manufacturing Orders › *Start* | [WH/MO/00006](https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6b200bba6833155b66a63a2e/6b201308a62994a5e39a434e/row/738ce31f-cf5f-439e-95d3-c321bf351601) | 2026-12-15 00:02:44 | 2026-12-15 00:02 | 2026年12月15日 00:02 |
| Was a custom format | Point of Sale › POS Orders › *Order Date* | [POS/2026/11/00024](https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6ad9d4a58b55cec05721fde6/6ad9d4a58b55cec05721fdea/row/f0777b2d-7969-4973-aaae-c9c6790882bc) | 2026-11-17 10:03:25 | 2026-11-17 10:03 | 2026-11-17 10:03 AM |

**What users will notice:** the four POS date-times use a 24-hour clock with no AM/PM; Locations' two dates use the
2026-12-15 form, not Dec 15, 2026; MyInvois Documents' *Validation Time* no longer shows seconds (the stored value
keeps them: 2026-12-10 20:40:23 read back after the change); the 42 that had the 年月日 form (41 in the Phase 5–7
sections, and Leads' *Closed On*) use the 2026-12-15 form.

## Decisions for me

**None.** No worksheet was skipped: no payload would have moved anything but the two keys. If LHDN's *Validation
Time* should keep its seconds, say so and that one control goes back to showtype `6`.

## The table

Every date control in EMS, in menu order. *(hidden)* marks a worksheet hidden from the menu. *Before* is the
10:52 survey; *after* is the 10:58 check.

| Section | Worksheet | Control | Type | showformat before | showtype before | showformat after | showtype after | Result | Control id |
|---|---|---|---|---|---|---|---|---|---|
| Sales | Orders | Expiration | Date | `0` | `3` | `0` | `3` | already right | `6ab0a141805aef703286cf82` |
| Sales | Orders | Quotation/Order Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ab0a425805aef703286cfdb` |
| Sales | Orders | Delivery Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ab0a9dabd43f55762c78047` |
| Sales | Orders | Signed On | Date & Time | `0` | `1` | `0` | `1` | already right | `6ab10089e54d2a34fa4e88c7` |
| CRM | Leads | Expected Closing | Date | `0` | `""` | `0` | `3` | changed | `6aad111d7d58b0f449314227` |
| CRM | Leads | Closed On | Date & Time | `1` | `""` | `0` | `1` | changed | `6aad111d7d58b0f44931422c` |
| Inventory › Operations | Transfer | Scheduled Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac313b75e337edf2bf1ba07` |
| Inventory › Operations | Transfer | Deadline | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac324270e590eb436fe2e7a` |
| Inventory › Operations | Transfer | Effective Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac324270e590eb436fe2e7b` |
| Inventory › Operations | Transfer | Delay Alert Date (Service) | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac3264391143e1169ecc205` |
| Inventory › Operations | Batch Transfers | Scheduled Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac3241a896787ba36304a10` |
| Inventory › Operations | Scrap | Effective Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac325430e590eb436fe2f1b` |
| Inventory › Stock & Tracking | Stock | Scheduled Count Date | Date | `0` | `3` | `0` | `3` | already right | `6ac323b70e590eb436fe2e2d` |
| Inventory › Stock & Tracking | Stock | Last Count Date | Date | `0` | `3` | `0` | `3` | already right | `6ac323b70e590eb436fe2e32` |
| Inventory › Stock & Tracking | Stock | Incoming Date (Service) | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac323b70e590eb436fe2e2b` |
| Inventory › Stock & Tracking | Lots & Serial Numbers | Expiration Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac322ae6f62fbbb4fe6e625` |
| Inventory › Stock & Tracking | Lots & Serial Numbers | Best Before Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac322ae6f62fbbb4fe6e626` |
| Inventory › Stock & Tracking | Lots & Serial Numbers | Removal Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac322ae6f62fbbb4fe6e627` |
| Inventory › Stock & Tracking | Lots & Serial Numbers | Alert Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac322ae6f62fbbb4fe6e628` |
| Inventory › Stock & Tracking | Packages | Pack Date | Date | `0` | `3` | `0` | `3` | already right | `6ac3240d896787ba363049ab` |
| Inventory › Stock & Tracking | Packages | Contents Refresh Due | Date & Time | `0` | `1` | `0` | `1` | already right | `6b0f207c882c395680e549da` |
| Inventory › Warehouse Setup | Locations | Last Inventory | Date | `MMM D, YYYY` | `3` | `0` | `3` | changed | `6ac322a50e590eb436fe2d75` |
| Inventory › Warehouse Setup | Locations | Next Inventory | Date | `MMM D, YYYY` | `3` | `0` | `3` | changed | `6ac322a50e590eb436fe2d76` |
| Inventory › Routes & Rules | Reordering Rules | Snoozed Until | Date | `0` | `3` | `0` | `3` | already right | `6ac32516896787ba36304a84` |
| Inventory › Routes & Rules | Reordering Rules | Deadline (Service) | Date | `0` | `3` | `0` | `3` | already right | `6ac32516896787ba36304a8a` |
| Inventory › Routes & Rules | Reordering Rules | Lead Horizon Date (Service) | Date | `0` | `3` | `0` | `3` | already right | `6ac32516896787ba36304a8b` |
| Inventory › Routes & Rules | Reordering Rules | Last Refreshed | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac5ba6e0e590eb436fe66f5` |
| Inventory › System Tables | Stock Moves *(hidden)* | Scheduled Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac322a60e590eb436fe2d96` |
| Inventory › System Tables | Stock Moves *(hidden)* | Deadline | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac322a60e590eb436fe2d97` |
| Inventory › System Tables | Stock Moves *(hidden)* | Delay Alert Date (Service) | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac326446f62fbbb4fe6e71a` |
| Inventory › System Tables | Stock Moves *(hidden)* | Forecast Expected Date (Service) | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac326446f62fbbb4fe6e720` |
| Inventory › System Tables | Stock Moves *(hidden)* | Reservation Date (Service) | Date | `0` | `3` | `0` | `3` | already right | `6ac326446f62fbbb4fe6e721` |
| Inventory › System Tables | Stock Moves *(hidden)* | Valuation Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6b1792347b41a95eb7211641` |
| Inventory › System Tables | Stock Move Lines *(hidden)* | Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac3239c0e590eb436fe2dea` |
| Inventory › System Tables | Stock Move Lines *(hidden)* | Scheduled Date (Service) | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac3239c0e590eb436fe2deb` |
| Inventory › System Tables | Package History *(hidden)* | Event Date (Service) | Date & Time | `0` | `1` | `0` | `1` | already right | `6ac32414896787ba363049cf` |
| Inventory › System Tables | Inventory Commands *(hidden)* | Committed At | Date & Time | `0` | `1` | `0` | `1` | already right | `6ad71873021d1ae0606c4b4e` |
| Inventory › System Tables | Inventory Commands *(hidden)* | Completed At | Date & Time | `0` | `1` | `0` | `1` | already right | `6ad71873021d1ae0606c4b4f` |
| Inventory › System Tables | Stock Ledger *(hidden)* | Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6afc0843771578d47519871b` |
| Contacts | Companies | Opening Date | Date | `0` | `3` | `0` | `3` | already right | `6b16b5a4a62994a5e397f043` |
| Contacts | Companies | Global Lock Date | Date | `0` | `3` | `0` | `3` | already right | `6b16b8546833155b66a44ff6` |
| Contacts | Companies | Tax Return Lock Date | Date | `0` | `3` | `0` | `3` | already right | `6b16b8546833155b66a44ff7` |
| Contacts | Companies | Sales Lock Date | Date | `0` | `3` | `0` | `3` | already right | `6b16b8546833155b66a44ff8` |
| Contacts | Companies | Purchase Lock date | Date | `0` | `3` | `0` | `3` | already right | `6b16b8546833155b66a44ff9` |
| Contacts | Companies | Hard Lock Date | Date | `0` | `3` | `0` | `3` | already right | `6b16b8546833155b66a44ffa` |
| Contacts | Companies | Hard lock kept | Date | `0` | `3` | `0` | `3` | already right | `6b16b8546833155b66a44ffb` |
| Products | Pricelists | Chain check | Date & Time | `0` | `1` | `0` | `1` | already right | `6abfae235e337edf2bf19c4a` |
| Products | Price Rules *(hidden)* | Start Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6abd21b591143e1169ec64e5` |
| Products | Price Rules *(hidden)* | End Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6abd21b591143e1169ec64e6` |
| Invoicing | Journals | Consolidate From | Date | `0` | `3` | `0` | `3` | already right | `6adb2d11021d1ae0606cfe2d` |
| Invoicing | Journals | Consolidate To | Date | `0` | `3` | `0` | `3` | already right | `6adb2d11021d1ae0606cfe2e` |
| Invoicing | Invoices | Invoice Date | Date | `0` | `3` | `0` | `3` | already right | `6aa920d74a73a3142152e68b` |
| Invoicing | Invoices | Due Date | Date | `0` | `3` | `0` | `3` | already right | `6aa920d74a73a3142152e68c` |
| Invoicing | Invoices | Delivery Date | Date | `0` | `3` | `0` | `3` | already right | `6aa920d74a73a3142152e696` |
| Invoicing | Invoices | Accounting Date | Date | `0` | `3` | `0` | `3` | already right | `6aa9f847e54d2a34fa4dfef0` |
| Invoicing | Invoices | Auto-post until | Date | `0` | `3` | `0` | `3` | already right | `6aa9f847e54d2a34fa4dfef9` |
| Invoicing | Invoices | Last Payment Date | Date | `0` | `3` | `0` | `3` | already right | `6ab357f3bd43f55762240c95` |
| Invoicing | Invoices | Payment Date | Date | `0` | `3` | `0` | `3` | already right | `6ab357f3bd43f55762240c97` |
| Invoicing | Invoices | Reversal date | Date | `0` | `3` | `0` | `3` | already right | `6ad9e5518b55cec05722026b` |
| Invoicing | Invoices | Discount Date | Date | `0` | `3` | `0` | `3` | already right | `6b15fb6fe65be97d24816679` |
| Invoicing | MyInvois Documents *(hidden)* | Issuance Date | Date | `0` | `3` | `0` | `3` | already right | `6adac3b5fe0c0b51fb8e4eeb` |
| Invoicing | MyInvois Documents *(hidden)* | Validation Time | Date & Time | `0` | `6` | `0` | `1` | changed | `6adac3b5fe0c0b51fb8e4eef` |
| Invoicing | Payments | Date | Date | `0` | `3` | `0` | `3` | already right | `6ab64ffcbd43f55762c4e544` |
| Invoicing | Journal Items | Date | Date | `0` | `3` | `0` | `3` | already right | `6b1520c66833155b66a413e2` |
| Invoicing | Journal Items | Due Date | Date | `0` | `3` | `0` | `3` | already right | `6b1520c66833155b66a413e9` |
| Invoicing | Reconciliations | Max Date of Matched Lines | Date | `0` | `3` | `0` | `3` | already right | `6b15fac77b41a95eb720aad7` |
| Invoicing | Reconciliations | Debit date | Date | `0` | `3` | `0` | `3` | already right | `6b160ddf7b41a95eb720ac64` |
| Invoicing | Reconciliations | Credit date | Date | `0` | `3` | `0` | `3` | already right | `6b160ddf7b41a95eb720ac65` |
| Invoicing | Accounting Reports | Date From | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf0142` |
| Invoicing | Accounting Reports | Date To | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf0143` |
| Invoicing | Accounting Reports | Computed On | Date & Time | `0` | `1` | `0` | `1` | already right | `6b16a96b050e3b2a11cf0145` |
| Invoicing | Accounting Reports | Before Year To | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf014a` |
| Invoicing | Accounting Reports | Due 120 | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf0152` |
| Invoicing | Accounting Reports | Due 30 | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf014f` |
| Invoicing | Accounting Reports | Due 60 | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf0150` |
| Invoicing | Accounting Reports | Due 90 | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf0151` |
| Invoicing | Accounting Reports | Initial To | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf014c` |
| Invoicing | Accounting Reports | Period From | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf014d` |
| Invoicing | Accounting Reports | Period To | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf014e` |
| Invoicing | Accounting Reports | Year From | Date | `0` | `3` | `0` | `3` | already right | `6b16a96b050e3b2a11cf014b` |
| Invoicing | Accounting Reports | Valuation To | Date | `0` | `3` | `0` | `3` | already right | `6b17a137a62994a5e3982b3b` |
| Invoicing | Valuation Adjustments | Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6b179250050e3b2a11cf36d2` |
| Activities | Activities *(hidden)* | Due Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6ab0cfb1e54d2a34fa4e8286` |
| Activities | Activities *(hidden)* | Done Date | Date | `0` | `3` | `0` | `3` | already right | `6ab0cfb1e54d2a34fa4e828b` |
| Activities | Activities *(hidden)* | Meeting Start | Date & Time | `0` | `1` | `0` | `1` | already right | `6ab2102be43d174ab3754828` |
| Activities | Activities *(hidden)* | Meeting End | Date & Time | `0` | `1` | `0` | `1` | already right | `6ab2102be43d174ab3754829` |
| Activities | Activity Plan Launches *(hidden)* | Plan Date | Date | `0` | `3` | `0` | `3` | already right | `6ab36256805aef7032e33446` |
| Point of Sale (POS) › POS Configuration | POS Configs | Last Closing Date | Date | `0` | `3` | `0` | `3` | already right | `6b110d3d6833155b66a35ada` |
| Point of Sale (POS) › POS Configuration | POS Configs | Consolidate From | Date | `0` | `3` | `0` | `3` | already right | `6b17fda47b41a95eb72129c2` |
| Point of Sale (POS) › POS Configuration | POS Configs | Consolidate To | Date | `0` | `3` | `0` | `3` | already right | `6b17fda47b41a95eb72129c3` |
| Point of Sale (POS) › POS Configuration | POS Configs | Consolidate Before | Date | `0` | `3` | `0` | `3` | already right | `6b17fda47b41a95eb72129c4` |
| Point of Sale (POS) › POS Operations | Sessions | Opening Date | Date & Time | `YYYY-MM-DD hh:mm A` | `""` | `0` | `1` | changed | `6ad9aacb8b55cec05721f237` |
| Point of Sale (POS) › POS Operations | Sessions | Closing Date | Date & Time | `YYYY-MM-DD hh:mm A` | `""` | `0` | `1` | changed | `6ad9aacb8b55cec05721f238` |
| Point of Sale (POS) › POS Operations | POS Orders | Order Date | Date & Time | `YYYY-MM-DD hh:mm A` | `""` | `0` | `1` | changed | `6ad9d4a68b55cec05721fdf5` |
| Point of Sale (POS) › POS Operations | POS Payments | Payment Date | Date & Time | `YYYY-MM-DD hh:mm A` | `""` | `0` | `1` | changed | `6ad9d4d8cf693fce891ab86b` |
| Purchase | Purchase Orders | Order Deadline | Date & Time | `0` | `1` | `0` | `1` | already right | `6b1fa881a62994a5e39a2c25` |
| Purchase | Purchase Orders | Expected Arrival | Date & Time | `0` | `1` | `0` | `1` | already right | `6b1fa881a62994a5e39a2c26` |
| Purchase | Purchase Orders | Confirmation Date | Date & Time | `0` | `1` | `0` | `1` | already right | `6b1fa881a62994a5e39a2c27` |
| Analytic Accounting | Analytic Lines | Date | Date | `1` | `""` | `0` | `3` | changed | `6b20095da62994a5e39a4108` |
| Manufacturing | Manufacturing Orders | Start | Date & Time | `1` | `""` | `0` | `1` | changed | `6b200bba6833155b66a63a42` |
| Manufacturing | Manufacturing Orders | End | Date & Time | `1` | `""` | `0` | `1` | changed | `6b200bba6833155b66a63a43` |
| Manufacturing | Manufacturing Orders | Deadline | Date & Time | `1` | `""` | `0` | `1` | changed | `6b200bba6833155b66a63a44` |
| Repair | Repair Orders | Scheduled Date | Date & Time | `1` | `""` | `0` | `1` | changed | `6b20174da62994a5e39a4499` |
| Maintenance | Equipment | Assigned Date | Date | `1` | `""` | `0` | `3` | changed | `6b201b567b41a95eb722c1ed` |
| Maintenance | Equipment | Warranty Expiration Date | Date | `1` | `""` | `0` | `3` | changed | `6b201b567b41a95eb722c1f4` |
| Maintenance | Equipment | Scrap Date | Date | `1` | `""` | `0` | `3` | changed | `6b201b567b41a95eb722c1f5` |
| Maintenance | Maintenance Requests | Request Date | Date | `1` | `""` | `0` | `3` | changed | `6b201b64a62994a5e39a4511` |
| Maintenance | Maintenance Requests | Scheduled Date | Date & Time | `1` | `""` | `0` | `1` | changed | `6b201b64a62994a5e39a4518` |
| Maintenance | Maintenance Requests | Close Date | Date | `1` | `""` | `0` | `3` | changed | `6b201b64a62994a5e39a451a` |
| Project | Projects | Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b201ca7050e3b2a11d0d7b0` |
| Project | Projects | Expiration Date | Date | `1` | `""` | `0` | `3` | changed | `6b201ca7050e3b2a11d0d7b1` |
| Project | Tasks | Deadline | Date & Time | `1` | `""` | `0` | `1` | changed | `6b201cbbe65be97d2483892f` |
| Employees | Employees | Birthday | Date | `1` | `""` | `0` | `3` | changed | `6b202bb2e65be97d24838e7e` |
| Employees | Employees | Departure Date | Date | `1` | `""` | `0` | `3` | changed | `6b202bb2e65be97d24838e84` |
| Employees | Employee Versions *(hidden)* | Effective Date | Date | `1` | `""` | `0` | `3` | changed | `6b202bbd6833155b66a645bd` |
| Employees | Employee Versions *(hidden)* | Contract Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b202bbd6833155b66a645c0` |
| Employees | Employee Versions *(hidden)* | Contract End Date | Date | `1` | `""` | `0` | `3` | changed | `6b202bbd6833155b66a645c1` |
| Employees | Employee Versions *(hidden)* | End of Trial Period | Date | `1` | `""` | `0` | `3` | changed | `6b202bbd6833155b66a645c2` |
| Time Off | Mandatory Days | Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b2031e2050e3b2a11d0de80` |
| Time Off | Mandatory Days | End Date | Date | `1` | `""` | `0` | `3` | changed | `6b2031e2050e3b2a11d0de81` |
| Time Off | Allocations | Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b2032236833155b66a646d2` |
| Time Off | Allocations | End Date | Date | `1` | `""` | `0` | `3` | changed | `6b2032236833155b66a646d3` |
| Time Off | Allocations | Date of the last accrual allocation | Date | `1` | `""` | `0` | `3` | changed | `6b2032236833155b66a646d9` |
| Time Off | Allocations | Date of the next accrual allocation | Date | `1` | `""` | `0` | `3` | changed | `6b2032236833155b66a646da` |
| Time Off | Time Off | Request Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b203231e65be97d24838fb6` |
| Time Off | Time Off | Request End Date | Date | `1` | `""` | `0` | `3` | changed | `6b203231e65be97d24838fb7` |
| Recruitment | Applicants | Availability | Date | `1` | `""` | `0` | `3` | changed | `6b2037886833155b66a64a1c` |
| Recruitment | Applicants | Hire Date | Date & Time | `1` | `""` | `0` | `1` | changed | `6b2037886833155b66a64a1d` |
| Recruitment | Applicants | Refuse Date | Date & Time | `1` | `""` | `0` | `1` | changed | `6b2037886833155b66a64a22` |
| Fleet | Vehicles | Order Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039606833155b66a64bf1` |
| Fleet | Vehicles | Registration Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039606833155b66a64bf2` |
| Fleet | Vehicles | Cancellation Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039606833155b66a64bf3` |
| Fleet | Vehicles | First Contract Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039606833155b66a64bf4` |
| Fleet | Odometer Readings | Date | Date | `1` | `""` | `0` | `3` | changed | `6b203974a62994a5e39a530c` |
| Fleet | Driver History | Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039787b41a95eb722cbaa` |
| Fleet | Driver History | End Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039787b41a95eb722cbab` |
| Fleet | Contracts | Contract Start Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039887b41a95eb722cbcd` |
| Fleet | Contracts | Contract Expiration Date | Date | `1` | `""` | `0` | `3` | changed | `6b2039887b41a95eb722cbce` |
| Fleet | Services | Date | Date | `1` | `""` | `0` | `3` | changed | `6b203992a62994a5e39a5337` |
