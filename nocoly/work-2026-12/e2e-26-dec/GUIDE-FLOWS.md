# EMS user-flow test, 26 December 2026: writing the flows

EMS is a live Nocoly HAP app that rebuilds Odoo 19 for a Malaysian company (NOCOLY SDN. BHD., RM). You own ONE module and write its complete set of end-to-end user flows. Other people test them
later in a real browser from your text alone, so every step must be doable and every expected result checkable. Work folder: `/tmp/claude-0/s/540252497051/scratchpad/uft` (cd there first).

**You only read the app. Write nothing in it, press nothing, start no browser, no git, no sub-agents, write no file yourself except through `./fl`.**

## Your budget: about 40 calls
- Read in few, large calls. `sheets/<module>.md` and `old/<module>.md` hold most of what you need: the old test has exact steps and figures that were really seen, and its last part says how the app behaves since each repair.
- **Store your first two or three flows before your 15th call**, then go on, two or three flows at a time. Look into a workflow, a decision or Odoo's source only for the one fact that the step you are writing needs.
- A fact you cannot settle in two calls: write what the business needs (Odoo's behaviour) and note in `basis` "the tester settles: …". Do not study the app for its own sake.

## Read, in this order (sections and greps, not whole big files twice)
1. `sheets/<module>.md`: the module as it is live today: worksheets, fields (`*` required), views, buttons, rules, automations with ids.
2. `old/<module>.md`: the test of 24-25 December: its flows with exact steps and results, then every finding and **how the app behaves since the repair**. All findings were repaired or built after that test, step by step, but the jobs
   were never walked again from start to end. That is what your flows are for.
3. When an expected result is not clear: the hand-off of your worksheets in `/home/user/odoo/nocoly/worksheets/NN-*.md`, `/home/user/odoo/nocoly/BUSINESS-RULES.md`, `DECISIONS.md`, `OWNER-DECISIONS.md` (grep), Odoo's source `/home/user/odoo/addons/`,
   and how an automation works: `./wf.py <workflow id> | head -60` (`--detail` only with grep). A recorded decision wins over Odoo.

## What a good set is
- **The owner's rule: every test follows the real business process**, end to end, with the operation types, parts, places, documents and statuses a real user would use. No shortcut, no stand-in. Where the business needs a set-up first, the flow makes it.
- A flow is a real job as one person (or two in turn) does it from start to end, 5 to 14 steps, in business order. Think first: what does a company do with this module in a normal month, what goes wrong, what is undone, what is reported?
- Use the old flows as raw material, do not copy them one by one: join small ones that belong to one job, correct expected results to the repaired behaviour, drop what is trivial, add what is new (the things *built* on 25 December) and what the old
  test left out although it can be tested.
- **Complete** means: every worksheet and page of the module is used, every button is pressed at least once, every earlier finding is proved by a step in its natural place, the main automations are proved, the blocking rules get a bad value
  (type `refusal`), and there are flows for partial, cancel, undo, return, change after confirm, and for the figures on the dashboards. `./fl cover <module>` lists what is missing. What cannot be tested goes to `./fl skip` with the reason.
- Put the important jobs first: the first flows are the ones a company cannot live without. Aim at 10 to 18 flows for a module; a large one (Inventory, Finance) up to 24. No padding: a step that proves nothing is left out.
- Cross-module chains have one owner, so nothing is tested twice: lead to quotation = crm; quotation to delivery to invoice to payment = sales; purchase order to receipt to bill to payment = purchase; stock moves, returns, counts, reordering, lots, packages,
  valuation = wms; invoices, payments, bank, tax, ledger, reports in depth = finance; till to closing entry = pos; bill of materials to finished goods = mrp; repair, maintenance, vehicles = service; hire, leave, expense claim to reimbursement = hr;
  project, task, timesheet to invoice = project; contacts, products, variants, units, companies, menu, Operation Deck, role rights = master. Walk your chain to its real end (money booked, goods counted), even when the last steps are in another module.

## Every flow is repeated by a machine
After the first test every flow is replayed again and again until Monday, each time with new records (the names get r2, r3 …), several modules at the same time. So:
- No step may lean on a state that exists only once ("the list is empty", "the number is S00702", "the dashboard shows 5"). For dashboards, reports and shared accounts write the change: "goes up by 330.00 against step 1"; narrow it to the flow's own contact, product, project or date where the page allows it.
- A flow leaves nothing behind that stops the next round: tills closed, own rules and schedules archived, shared goods released, switches as they were.
- What only the eye can judge (the layout of a print) is a step of its own, so that all the others can be replayed.

## How a step is written
- `do`: exact and complete: which record, which fields with which values, which button, which tab. A tester with no other knowledge must be able to do it. Values are concrete (names, quantities, prices, taxes, dates as "today + 7 days").
- `where`: menu path or record and tab. `expect`: exact figures and words (status, quantity, untaxed, tax, total, account and amount of a journal entry, who is told). Work the figures out yourself and check the sum. Two or three facts a step, not ten.
- `type`: normal, refusal (the app must say no), automation (something happens by itself), cross-module.
- `covers` of a step: ids of earlier findings it proves, e.g. `["CRM-G7"]`.
- Names: the tester's tool puts `TEST 26DEC <MODULE>` in front, so write names as `[office chairs]` in square brackets: they become "TEST 26DEC CRM office chairs". Every record a flow needs is made in the flow or named in `start`; later flows may use what earlier flows made ("made in E2E-CRM-01").
  Prefer own records for stock, products, contacts, employees, projects. Existing set-up may be used as it is (taxes `10% G`, `8% S`, journals, units, warehouses, the company's price lists); say which.

## Limits of the test (write the flows so that they respect them)
- Testers change no configuration that others use: nothing on Companies, lock dates, existing journals, taxes, warehouses, operation types, stages, roles, other people's records. Adding an own set-up record is fine.
- Nothing may leave the app: no e-mail, no *Send*, no MyInvois, no share link, no Stripe. A step may open such a window and read it; the sending itself goes to `./fl skip`. An invoice from a till order is sent to MyInvois by itself: do not make one. Confirming an ordinary customer
  invoice is safe (*Send on Confirm* is off).
- One person only: Boon Hong Chai (Travis), an administrator. No other colleague is put into a person field, no *Select Role*, no schedule started by hand (a result that a nightly schedule brings cannot be tested today: skip it with that reason, unless another way shows it).
- Messages that a workflow pushes to the screen cannot be seen in the test browser; the tester checks them in the run history. Say in `expect` what the message says all the same.
- Workflow runs are limited: no step that makes more than about 20 records.

## Storing
`./fl add <module> <<'JSON'` with one flow or a list (two or three flows at a time), checked at once:

    {"id":"E2E-CRM-01","name":"From first call to won deal","who":"Salesperson","goal":"one plain sentence","kind":"main|exception|setup|reporting","modules":["sales"],"old":["CRM-03","CRM-05"],
     "start":["what must exist before, or 'nothing'"],
     "steps":[{"no":1,"do":"…","where":"…","expect":"…","type":"normal","covers":["CRM-G7"]}],
     "covers":["Leads","Leads › Won","CRM - An opportunity belongs to its salesperson (automation)"],
     "basis":"old flow CRM-03; addons/crm/models/crm_lead.py:1234; DECISIONS.md › …"}

`modules`: the other modules whose workflows the flow starts (their run history is read after the flow): crm sales pos purchase wms mrp service finance hr project master. Buttons go into `covers` as `Worksheet › Button`, spelled as in the sheet.

A hook may stop your first shell call and ask for facts: state them in a sentence and send the same call again.
Finish when `./fl cover <module>` shows nothing left. Then answer in at most 25 lines: number of flows and steps, one line per flow (id, name), what is skipped and why, and anything in the live configuration that already looks wrong (with id).
Plain English, short sentences, no priority labels.
