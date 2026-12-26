# Values that get lost on the way, and messages without their facts

26 December 2026, 18:42 to 19:40. Asked by the owner after the interview email without its place: "check this situation might happen in another module or task".

**Answer.** Yes, in three more places a value was lost inside a run: two in batches of transfers, one in the notice about a meeting. All three are repaired and proven.
Eleven texts to people lacked a fact or were hard to read; they are repaired. Two points are open. No other window of a button drops what a user types.

## What was looked at

| Module | Workflows | Steps | Steps that empty a field | Calls of another workflow | Window fields | Messages | Printed files |
|---|---|---|---|---|---|---|---|
| (loops) | 11 | 98 | 1 | 3 | 0 | 0 | 0 |
| crm | 57 | 443 | 25 | 5 | 11 | 14 | 0 |
| finance | 288 | 4255 | 121 | 200 | 36 | 86 | 3 |
| hr | 128 | 1792 | 69 | 37 | 27 | 56 | 0 |
| master | 78 | 1093 | 33 | 39 | 7 | 23 | 0 |
| mrp | 78 | 1204 | 27 | 85 | 4 | 32 | 0 |
| pos | 57 | 795 | 17 | 71 | 9 | 33 | 1 |
| project | 62 | 666 | 25 | 22 | 4 | 10 | 0 |
| purchase | 77 | 920 | 16 | 32 | 0 | 29 | 4 |
| sales | 121 | 1875 | 36 | 57 | 13 | 32 | 3 |
| service | 85 | 970 | 39 | 31 | 3 | 15 | 0 |
| wms | 306 | 5619 | 111 | 288 | 42 | 144 | 14 |
| **all** | **1348** | **19730** | **520** | **870** | **156** | **474** | **25** |

Messages of the workflows that are on: 380 notices, 71 on the screen, 19 emails, 4 of an older kind of notice. Fields, buttons and rules of all 210 worksheets were read again at 18:55.

1. **Lost inside a run**, all 1,348 workflows: a value read after it was emptied (single, batch, find-and-update steps, also computed fields and both sides of a relation); a list that HAP
   fetches again at every use, after a value it depends on was changed; a search for the old value; a workflow that is called after the emptying or not waited for; another workflow of the same
   record; a value overwritten before a message, print or new record; a deleted record; a print after emptying. 319 places were listed, grouped by workflow and step, and judged; 2 were real losses.
2. **Read too early**: 64 workflows that start by themselves and tell somebody something. 8 values are written by another workflow of the same save; 1 was wrong (LOST-12).
3. **Windows**: 338 buttons, 156 fields. 127 are read by the button's own workflow, 25 by another workflow, by a computed field or shown on the record, 4 are lists that only show something.
   The other way round: *Meeting* had no link (repaired before); *Reschedule* tells nobody (LOST-14). In the list of the other windows I found none that misses something its reader needs.
4. **Names of printed files**, 25 steps. No email step uses a slash in the name any more (read from the steps; four were repaired at 18:40). In the app the name is whole too: *Delivery Slip XVQ/OUT/04669* is saved as "Delivery Slip XVQ_OUT_04669.docx"
   (downloaded in the browser). Nothing to repair there.
5. **Messages**, 474 steps, all texts read; 59 kinds whose text comes from code were read as real notices. A notice in the inbox shows only the name of its step and the text, not the record:
   a text without a number leaves the reader in the dark.

## Findings

| Finding | Module | Where | What gets lost | Who notices | State and test |
|---|---|---|---|---|---|
| LOST-1 | wms | Batch Transfers / Inventory - transfers selected on a batch join it | Transfers that are put on a batch do not take its Responsible | the person responsible | repaired. BATCH/00175, 19:25, in the browser: joined 2, wrote the Responsible to 2. |
| LOST-2 | wms | Batch Transfers / Validate | A transfer that is left out of a batch at Validate is not put into the next automatic batch | nobody was told | repaired. BATCH/00175, 19:26:38: XVQ/IN/04681 left the batch and the automatic batches started for it in the same second. |
| LOST-12 | crm | Activities / Notify Activity Assignee, Notify Activity Reassignment | The notice about a new meeting tells the moment it was typed, not when it takes place | the assigned people | repaired. New meeting in the browser, 19:30: "28/12/2026 02:30:00 PM. Place: Room 7. https://…". |
| LOST-3 | crm | the same two workflows | The notice about a meeting does not say where it is and has no link | the assigned people | repaired. See LOST-12. |
| LOST-4 | hr | Applicants / Recruitment Sub - One interviewer is told | An interviewer is told only the name of the applicant | interviewer | repaired. The step run by itself with sample values; a real notice needs a second person, whom the test may not use. |
| LOST-5 | wms | Lots & Serial Numbers / Inventory Sub - expiry alert for one lot | The expiry alert does not say which lot | owner of the lot | repaired. The step run by itself with sample values; not yet seen in a real alert. |
| LOST-6 | finance | Analytic Lines / Timesheets - Deleted hours leave their order line | The notice about deleted hours names neither the hours nor the invoice | who deleted them | repaired. Read back only; no hours on an invoice were deleted since. |
| LOST-7 | wms | Transfers / Inventory - reserve after confirmation, Inventory Sub - check availability | A failed reservation does not say which transfer | who confirmed | repaired. Read back only; no reservation has failed since. |
| LOST-8 | hr | Expenses / Submit | The approver of an expense is not told whose it is | approver | repaired. Read back only; a notice needs a second person. |
| LOST-9 | project | Tasks / Project Sub - An assignee gets the task on their board | The notice about a new task names neither the project nor the deadline | assignee | repaired. Real notices of 19:26: "… in the project …. Deadline: 28/12/2026 09:00 AM." |
| LOST-10 | sales | Orders / Confirm | A refused Confirm does not say which order | salesperson | repaired. Real notice of 19:17: "S01106: A combo on this order has no products yet. …" |
| LOST-11 | finance | Archive of Chart of Accounts, Journals, Product Variants, Products, Operation Types | Names stand in brackets and quotes in the notice of a refused Archive | who archives | repaired. The step run by itself: "Cash and Bank"; not yet seen in a real notice. |
| E2E-NEW-B4 | finance | Contacts / Invoicing Sub - Make a statement of account | The first payment reminder a customer ever gets says that it was reminded before | customer | repaired. Its code run on six histories (none, one, two earlier reminders, one of last year, one of today): right every time. No reminder was sent. |
| LOST-13 | hr | Applicants / the look of the email in Recruitment - Plan an interview (mail/applicant.js) | The preview line of the interview email writes the date in another way than the email | applicant | repaired. Published for the three applicant emails, its test run passed; no email sent. |
| LOST-14 | crm | Activities / button Reschedule | Nobody is told when a meeting or an interview is moved | interviewers, applicant | open. Read from the workflows; needs a decision who is told and by what. |
| LOST-15 | hr | Employees / the coach follows the manager (writes), the time off approver … and the expense approver … (read) | After a change of manager the approvers could stay with the former manager (a risk, not proven) | employee, approver | open. Not proven: in the one real case (24 Dec 22:42) both followed. Remedy: a pause of ten seconds in front of the first step of the first workflow. |

Workflow ids, versions before and after, and how to take each one back: `fixes/REPAIRS.md`. Full text of each finding: `health/lost-findings.json`.

## Looked at and no fault

- **Read after emptying** (75 places): the reader asks whether the field is empty now (*Message* of the expense buttons, *Refused because*), or it was filled again in between (consolidated e-invoices,
  reordering rules, *Invoice Message* of a till order).
- **Called after emptying** (70): the caller empties the field so that the called one starts clean, or that one reads another record. The two consolidation loops are always waited for.
- **Overwritten** (114): the new value is the one that is meant (*Step Assigned To*, *Message*, *Files of the email*).
- **Searches** (34): they want the others that still have the old value.
- **Deleted record**: "Session POS/2026/00128 is cancelled" names a deleted session rightly: HAP keeps the values.
- **Send Quotation**: prints and sends before it empties *Message* and *Copy To*; quotation and order stand on paths that exclude each other.
- **Email of a stage** waits until recruiter and company are filled in. This is the pattern to copy.
- **About 60 notices to the person who just pressed a button on one open record** have no number ("Nothing is counted on this line yet"). Left: the record is in front of him.

## Open

- **LOST-14**, moved meetings: a decision is needed who is told, and whether the applicant gets an email.
- **LOST-15**, former manager: a risk, not proven. Remedy: a pause of ten seconds as first step of *Employees: the coach follows the manager*.
- Seen in no real notice yet, as they need another person or a rare event: LOST-4, 5, 6, 7, 8, 11. Their steps were run by themselves or read back.
- Dates in the time off, contract and closing notices are written "8 Mar 2027", not 08/03/2027. Clear to read, so left; the rule of 25 December speaks of fields.
- Not looked at: the code inside the till, the scan screen and the dashboards; the Chinese texts.

## Run it again

    cd uft; rm health/wfd/<id>.json for what changed (or all); python3 health/dump_wf.py      every workflow, 20 minutes for all
    python3 health/dump_ws.py                 fields, rules and buttons, 1 minute
    python3 health/lost2.py --class A,L,Q,B,O,X,P      only what is new since health/lost-judged.json; --all shows everything
    python3 health/other.py · race.py · early.py       other workflows of the same record; two that start together; messages that read too early
    python3 health/windows.py · files.py · msgs.py     windows, file names, all messages
    python3 health/st.py <end of an id> tree           the steps of one workflow, short;  who.py "<Worksheet>" "<Field>"   who writes and reads a field

## Three rules for builders

1. A step reads a field when it runs, and a *get several records* step without *fetch at once* looks again at every use. Empty the helper fields last, and tick *fetch at once* on a list that a later step changes.
2. Workflows that start on the same save run side by side. Read what the user typed, not what another workflow makes of it, or wait first.
3. A notice shows no record. Put the number or the name in the text.

## Left behind by the tests

Product "TEST 26DEC NEW crate for lost values", receipts XVQ/IN/04679 (done) and 04681 (ready), BATCH/00175, two meetings "TEST 26DEC NEW site visit …". One receipt (PBNK1/2026/00099) and one statement
of account went to the owner's own address at 19:30 (`mails.jsonl`); whether the PDF carries its whole name is to be seen there. The test run of a code step can answer with the values of the
run before: ask it twice.
