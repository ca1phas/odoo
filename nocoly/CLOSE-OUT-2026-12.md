# Close-out — December 2026

Run of 14 Dec 2026, in the live app **EMS** (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, org Nocoly), through the
Nocoly MCP only. Two parts: **A** closed Phase 1 (read-only); **B** built Purchase. The docs are on `travis/status_updated`
and `19.0`; this file was last brought up to date by the audit late on 14 Dec 2026 (Part A re-read, every item of
the brief checked).

## Your answer — 14 Dec 2026: "accept all recommendations" (and again late that evening, for 22–25)

Recorded as given (`DECISIONS.md` › *Close-out decisions*). What came of each:

| # | Recommendation accepted | State |
|---|---|---|
| 1 | Payment Terms: tick and view | **Done** — `worksheets/10-payment-terms.md` §4; 4 tests pass, the line-deleted case not run |
| 2 | Members for the four accounting roles | **Yours** — say who does what and I can add them (adding members needs your approval) |
| 3 | The Phase 1 pattern on the 58 later worksheets | **Yours, in the browser** — the Nocoly MCP cannot change role permissions |
| 4 | Delete the TEST records after a reviewer signs off 24 | **Waiting** for the sign-off; the list below is complete |
| 5 | One reviewer, 01–13 then 24 | **Yours** — name the reviewer |
| 6 | No unbuilt bundle now | **Recorded** |
| 7 | Delete the two leftover Purchase workflows | **Done** — and the copied sub-process; the original read back intact |
| 8 | Delete *ZZ obsolete – Order Lines* | **Done** — the other 21 controls read back unchanged |
| 9 | Build the Inventory receipt | **Done** — 6 tests pass, including your Validate on WH/IN/00386 (Received 5, Waiting Bills) and your Create Bill on P00003 (24 §8, tests 31 and 33) |
| 10 | Purchase rules | **Done through hap-cli** — from Odoo's 19.0 form (24 §3.1). Your browser check found that the four on the order did not reach a line opened as its own record (Product could be changed); so the same four now also sit on the lines, on a hidden *Order Status* lookup, and were proved on TEST P00005 through RFQ, Confirm and Cancel (24 tests 43–44). **Seen in the browser** (the browser check by Claude in Chrome, late on 14 Dec, 16 checks, all pass) — test 45 done |
| 11 | `nullzero "1"` | **Done** — Subtotal, Total, Tax and the order's Taxes; tested (24 test 39) |
| 12 | Tax rate filter "Percentage only" | **Done, with your choice of the live fix** (asked 14 Dec): two hidden helpers and Total on the live rate, as Order Lines and Invoice Lines; every TEST amount unchanged (24 tests 40–41) |
| 13 | Placement | **Yours, in the browser.** Covers Invoices' *Purchase Orders*, *Receipts* (Purchase Orders), *Stock Moves* (Purchase Order Lines), *Purchase Orders* (Transfer), *Purchase Order Lines* (Stock Moves), *Does not add up to 100%* (Payment Terms) and the Purchase section's place in the menu. The two new helpers on Purchase Order Lines are hidden, so their row does not show |
| 14–15 | Buttons' conditions and the browser re-runs, to the reviewer | **Conditions fixed** through hap-cli (Confirm Order and Cancel joined their statuses with AND; now OR) and checked per record by the server. **You pressed Confirm Order on P00004 at 19:19 — passes** (test 34: new receipt WH/IN/00388), **and Cancel at 19:27 — passes** (test 35: the order and WH/IN/00388 Cancelled). All four buttons pass in the browser; the other browser re-runs stay with the reviewer |
| 16 | Auto-post fields stay hidden | **Recorded** |
| 17 | Look for the Read-only role | **Yours, in the browser** |
| 18 | Ask Teh Li Wei about the QA records | **Yours** |
| 19 | Accept the two Purchase differences | **Recorded** |
| 20 | Purchase ids into `build/ids.json` | **Done** — 90 keys, nothing overwritten |
| **21 (new)** | **Delete two more empty leftovers**: unpublished sub-processes named *Purchase Orders: Billing Status (one order)*, `6b1fa9f19f49f7a967edbb60` and `6b1faa14a7d279fdd1b02e4e`, made by the first session's failed batches. Options: (a) delete; (b) keep. **Recommend (a).** Not covered by decision 7, so not deleted until asked | **Done** — you said "delete them"; both deleted and read back gone |
| 22 | Descriptions on the four appended controls | **Done** — one version-pinned save each, every other control unchanged: Invoices (134 compared), Payment Terms (13), Transfer (60), Stock Moves (80) |
| 23 | Keep Order Lines as a relation table | **Recorded** |
| 24 | Test the delete paths by deleting two TEST lines, no posting | **Done** — workflow D and Payment Terms' line-deleted workflow both pass (24 test 25, 10 test 27). Cancel with a posted bill stays untested, as chosen |
| 25 | A TEST vendor to test the fiscal-position default | **Done** — workflow E gave TEST P00006 the vendor's Fiscal Position (24 test 5) |
| 26 | To Bill only on a Purchase Order | **Done** — A checks the order's Status; new workflow J works the lines out again when the Status changes (24 tests 49–50) |
| 27 | Unit and Taxes from the product | **Done** — a hidden Product Template link and two form defaults, as Sales' lines do; new workflow K fills them for lines made through the API (24 tests 51–52). The browser look is test 53 |
| 28 | The tax picker | **Done** — seen in the browser (24 test 48) |
| 29 | Delete the empty leftover workflow | **Done** — `6b1ff9c9a7d279fdd1bd054a` deleted after a re-read (no steps, disabled, nothing refers to it); J and its per-line flow intact, test 49 re-run and passing |
| 32 | Delete the hidden Sales helper *ZZ obsolete – Tax rate (first tax)* | **Done** — you said "delete the obsolete Sales field". Nothing referred to it (Order Lines' and Orders' controls, rules and views); one version-pinned save dropped only it, the other 66 controls read back unchanged, and all 137 Sales lines, 49 orders and 16 Purchase records read the same amounts before and after |

## Done

### A · Phase 1 close-out — read live, nothing written

| What | Result | Where |
|---|---|---|
| 15's five defects | None known to be open. 1.1: two of four controls now hidden for everyone; the other two still locked by their rule (enabled, read through hap-cli). 1.2: Auto-post until hidden everywhere. 1.3: the Journal picker is now filtered by type (built by someone since Sep). 1.4: moot. 6.6: still fixed | `worksheets/15-ui-conformance.md` §7 |
| Payment Terms' two disabled rules | **Still disabled** (read through hap-cli, the MCP cannot read rules); no rule replaced them; all 10 terms add up to 100 %; decision 1's workflows now flag a term that does not | `LIVE-STATE.md` › *Phase 1 re-checked live* |
| TEST records from hand-offs 01–23 | **None from the hand-off builds.** Three in hand-off 14's CRM worksheets, made by hand by the CRM's builder: Sales Teams *Test* `4b29825d-fd4a-4a5c-89c2-4298b436356f`, CRM Tags *testtest* `04e9e5d7-c422-46a2-bb4e-758c225d812c`, Campaigns *test campaign* `d6a90389-6e3d-43b3-b919-ea913aef42ae`. Whole app scanned (93 worksheets): everything else is other people's Inventory, POS and CRM-activity QA | same |
| The four accounting roles | Per-role table of worksheets and fields, re-read that evening; designed cells hold on every Sep worksheet; no members; HAP's default on 58 worksheets; Read-only (只读) no longer listed | same |
| REVIEWING | Phase 1 close-out section; live state on rows 01–15; row 24 | `REVIEWING.md` |

### B · Purchase — built through the MCP and hap-cli, tested through the API and partly in the browser by the owner

| What | Ids | Verified |
|---|---|---|
| Section **Purchase** | `6b1fa86eaf1ecb19308211b1` | read back |
| **Purchase Orders** (22 fields) | `6b1fa8816833155b66a6260a` | read back; field ids in `worksheets/24-purchase.md` §2 |
| **Purchase Order Lines** (18 fields, hidden from the menu) | `6b1fa8ada62994a5e39a2c66` | read back |
| Invoices › **Purchase Orders** (one append) | `6b1fa949a62994a5e39a2cba` | 148 → 149 controls, nothing else changed, id-by-id |
| Buttons Confirm Order · Create Bill · Cancel · Set to Draft | `6b1fa991050e3b2a11d0b90c` · `6b1fa9917b41a95eb722a70c` · `6b1fa991050e3b2a11d0b90e` · `6b1fa9917b41a95eb722a70e` | button workflows published; pressed by the owner in the browser: Create Bill, Set to Draft, Confirm Order and Cancel all pass (tests 33, 24, 34, 35) |
| Button workflows (write *Requested action*) | `6b1fa991a7d279fdd1b02596` · `6b1fa991406cffbe8aa21ec9` · `6b1fa9917550ca82e614b9e0` · Set to Draft `6b1fa9917550ca82e614b9e7` | published |
| Purchase Orders: Confirm Order | `6b1fb7319f49f7a967f9e4cd` | tests 8, 11–14 pass |
| Purchase Orders: Create Bill (v2) + sub-process *one order line* | `6b1fb7dfa7d279fdd1b116cd` + `6b1fb84c37de72479dfafc75` | tests 15–18 pass; bills add up to the order total |
| Purchase Orders: Cancel | `6b1fb79aa7d279fdd1b11166` | tests 19–20 pass; the posted-bill refusal not run |
| A · Purchase Order Lines: To Bill follows the quantities | `6b1fb644a7d279fdd1b0fe7e` | tests 1–3 pass |
| B · Purchase Orders: Billing Status follows the lines + sub-process *Billing Status (one order)* | `6b1fb673a7d279fdd1b105a4` + `6b1fb68c7550ca82e6155170` | tests 6–7 pass |
| C · Purchase Orders: Billing Status when the Status changes | `6b1fb7f737de72479dfaf7d8` | tests 10, 12, 19 pass |
| D · Purchase Orders: Billing Status when a line is deleted | `6b1fb8897550ca82e615834a` | published, **not tested** (deleting not approved) |
| E · An order made without the form gets the form's defaults | `6b1fb6bc7550ca82e6157160` | test 4 pass |
| F · A line made without the form gets the form's defaults | `6b1fb91e7550ca82e61acb11` | test 3 pass |
| Views *Requests for Quotation* · *Purchase Orders* | `6b1fb87d6833155b66a62c06` · `6b1fb87ee65be97d248375c5` | tests 22–23 pass |
| Rules (decision 10) | Purchase Orders `6b1fd573a62994a5e39a352e` · `6b1fd575050e3b2a11d0c53f` · `6b1fd577a62994a5e39a3530` · `6b1fd578050e3b2a11d0c541`; Purchase Order Lines `6b1fd5816833155b66a62ed7` · `6b1fd5836833155b66a62ed9` · `6b1fda32e65be97d24837980` · `6b1fda34e65be97d24837982` · `6b1fda36e65be97d24837984` · `6b1fda377b41a95eb722affc`; lookup *Order Status* `6b1fda2ca62994a5e39a35a6` | read back; the six line rules pass hap-cli's form check on TEST P00005; the order rules seen in part in the browser |
| `nullzero` and Tax rate (decisions 11–12) | four formulas; Tax rate's filter; helpers `6b1fd6fb7b41a95eb722afa8` · `6b1fd6fb7b41a95eb722afa9`; Total on the live rate | version-pinned saves, signature diff clean; tests 39–41 pass |
| Tests | **49 pass · 4 fail (all fixed) · 1 not run** (21, by your choice) | `worksheets/24-purchase.md` §8 |
| Docs | `worksheets/24-purchase.md` (new) · `LIVE-STATE.md` · `15-ui-conformance.md` · `REVIEWING.md` · `DECISIONS.md` · `CLAUDE.md` · `CONTEXT.md` marked superseded | commit `f632dc352`, both branches, fast-forward |

## Decisions for me

1. **Payment Terms' 100 % check.** The two rules are built and disabled because a roll-up does not follow unsaved
   rows (10 §3, test 5); nothing replaced them, so a term that does not add up to 100 % saves today.
   Options: (a) a workflow after save that ticks *Does not add up* and shows the term in a view, as States does for
   duplicate codes — visible, not blocking; (b) switch the rules on and accept that a correct new term is refused
   until saved twice; (c) leave it — the data is clean today.
   **Recommend (a).**
2. **Members for the four accounting roles** (Accounting Administrator, Accountant, Invoicing, Accounting
   Read-only). All four are empty; everyone works as an app administrator.
   Options: (a) name who belongs in each; (b) leave them empty until a client copy needs them.
   **Recommend (a)** once you say who does what — I cannot choose the people.
3. **The four roles on 58 worksheets at HAP's default** (own records, add, delete own, export): the 56 built after
   September plus the 2 Purchase worksheets. That breaks "only Accounting Administrator deletes and exports".
   Options: (a) give them the Phase 1 pattern — view for the accounting roles outside accounting, delete and export
   for Accounting Administrator only; (b) leave the defaults.
   **Recommend (a)**, worksheet group by group, after decision 2.
4. **Delete the TEST records** listed below.
   Options: (a) after a reviewer signs off 24; (b) now; (c) keep them as demo data.
   **Recommend (a).**
5. **Reviewer sign-off on 01–13.** None is recorded.
   Options: (a) name a reviewer to work through `REVIEWING.md`, including the browser re-runs in 15 §7; (b) sign
   them off yourself on the strength of the Phase 1 close-out; (c) leave them open.
   **Recommend (a)** — one person, one pass, 01–13 then 24.
6. **The four unbuilt bundles** in `plan/phases.json`: Product Variants' attributes (`bvar`: Attributes, Attribute
   Values, Product Attribute Lines, Template Attribute Values), Analytic Accounting (`bana`), Multi-currency
   (`bcur`) and Quote Builder (`bqb`, hand-off 17).
   Options: (a) build none now, each when a client needs it; (b) build all four; (c) build some.
   **Recommend (a)** — Variants' attributes with the first product that has options, Multi-currency with the first
   foreign-currency client, Analytic with Phase 6 Services, Quote Builder as a priced option.
7. **Delete the two leftover Purchase workflows**: *Purchase Order Lines: what is left to bill*
   `6b1fa9ce7550ca82e614beee` (never published) and *Purchase Orders: Billing Status follows the Status*
   `6b1fb7679f49f7a967f9e752` with its copied sub-process `6b1fb76b9f49f7a967f9e78e` (published, does nothing).
   Options: (a) delete both; (b) close the second and keep both as records.
   **Recommend (a).**
8. **Delete *ZZ obsolete – Order Lines*** `6b1fa8c2e65be97d24836fb8`, the hidden unlinked subtable on Purchase
   Orders. Options: (a) delete; (b) keep hidden. **Recommend (a).**
9. **An Inventory receipt for Purchase** (24 §6 lists exactly what it needs: two appends, three workflows).
   Options: (a) build it, with your approval to post TEST stock and to delete it after the test; (b) keep Received
   Qty typed by hand. **Recommend (a)** — it is the main gap left in Purchase.
10. **Interaction rules on Purchase** (browser only — the MCP has no rule tool): lines read-only on a confirmed or
    cancelled order; Received Qty and Billed Qty shown only on a Purchase Order.
    Options: (a) add them in the browser; (b) leave the form open. **Recommend (a).**
11. **`nullzero "1"` on the three line formulas (Subtotal, Total, Tax) and on Taxes** (browser only). Today an empty
    Discount leaves the amounts empty; workflow F fills 0 for API-made lines.
    Options: (a) switch it on; (b) rely on F and the form default. **Recommend (a)**, and keep F.
12. **The Tax rate roll-up's filter "Percentage only"** (browser only). It sums every tax's Amount, so a fixed-amount
    tax would read as a percentage. Options: (a) add the filter; (b) leave it — every tax in the app is a percentage
    today. **Recommend (a).**
13. **Placement**: Invoices' *Purchase Orders* control sits at row 9999; the *Purchase* section sits last in the menu.
    Options: (a) place the control in Other Info beside *Sales Orders* and move Purchase after Sales; (b) leave them.
    **Recommend (a)** — yours, in the browser.
14. **The buttons' enable conditions** cannot be read through the MCP. Options: (a) check them in the browser against
    Confirm Order: RFQ or RFQ Sent · Create Bill: Purchase Order and Waiting Bills · Cancel: not Cancelled · Set to
    Draft: Cancelled; (b) rely on the workflows' own checks. **Recommend (a)**, together with Purchase tests 24 and
    26 (the buttons and their notices).
15. **Browser re-runs owed by Phase 1**: 06 tests 12, 13 and 26; 05 test 19; the create forms of 03, 07, 08, 11.
    Options: (a) give them to the reviewer of decision 5; (b) run them yourself. **Recommend (a).**
16. **Auto-post until is hidden everywhere** (15 §1.2), as is Auto-post. Options: (a) keep both hidden — nobody uses
    auto-posting; (b) show them again with the 21 Sep rule. **Recommend (a).**
17. **Read-only (只读) is no longer listed** among the system roles. Options: (a) look in the browser and recreate it
    if a read-only seat is needed; (b) accept its removal. **Recommend (a)**, a two-minute check.
18. **Other people's test records** — Teh Li Wei's Inventory QA (4 products and 4 variants named *QA TEST-INV…*,
    7–8 Oct 2026, with their lots and moves), Teh's CRM activity tests (Sep), the three CRM test records in hand-off
    14's worksheets (*Test*, *testtest*, *test campaign*), Casimir's Inventory tests (Nov–Dec) and the owner's own
    POS QA (Nov) — all listed in `LIVE-STATE.md` › *TEST records left by hand-offs 01–23*. Options: (a) ask Teh and
    Casimir which are still needed; (b) delete; (c) keep.
    **Recommend (a).**
19. **Two Purchase differences from Odoo to confirm**: Create Bill refuses when nothing is waiting (19.0 makes a
    zero-quantity bill), and a cancelled bill does not lower Billed Qty (no bill-line → order-line link).
    Options: (a) accept both; (b) follow Odoo — build the link as a second append on Invoice Lines.
    **Recommend (a)** for now.
20. **`build/ids.json` does not hold the Purchase ids** — only `.md` files were approved this run; the ids are in
    `worksheets/24-purchase.md`. Options: (a) allow adding them under `"Purchase Orders: …"` keys; (b) leave them in
    the hand-off. **Recommend (a).**

### Found after your answer (14 Dec 2026, late evening) — answered: accept all, carried out as in the table above

22. **Descriptions on the four controls appended to existing worksheets.** Invoices' *Purchase Orders*, Payment
    Terms' *Does not add up to 100%*, Transfer's *Purchase Orders* and Stock Moves' *Purchase Order Lines* have none.
    Writing one is a full control save of that worksheet, which this run may not make. Proposed: "The purchase
    orders this bill was made from." · "Ticked when this term's percentage lines do not add up to 100%." · "The
    purchase order this receipt is for." · "The purchase order line this move brings in." Options: (a) approve one
    version-pinned save per worksheet, proved by signature diff; (b) type them in the browser; (c) leave them empty.
    **Recommend (a).**
23. **Order Lines as a real subtable.** The lines are a two-way relation shown as an editable table, because the MCP
    could not mount a subtable; hap-cli now can. Options: (a) keep the relation table — built and tested; (b) rebuild
    as a mounted subtable, which moves the roll-ups, ten rules and nine workflows onto it. **Recommend (a).**
24. **Three paths need a deletion or a posting to test:** workflow D (a line deleted), Payment Terms' line-deleted
    workflow, and Cancel refused while a bill is posted. Options: (a) approve deleting one TEST purchase line and one
    TEST payment-term line, and posting then cancelling one TEST bill; (b) approve only the two deletions; (c) leave
    them untested. **Recommend (b)** — posting writes journal items into the live ledger.
25. **Fiscal Position from the vendor (workflow E) is untested:** no contact has one — the listing, the record read
    and a filter agree. Testing needs a TEST vendor with one, and Contacts' own workflows, MyInvois included, would
    run on it. Options: (a) approve a TEST vendor, deleted with the other TEST records; (b) leave it untested.
    **Recommend (a).**

### Found by the browser check (14 Dec 2026, late)

26. **To Bill on a line of an order that is not a Purchase Order** reads the quantities (a cancelled order's service
    line shows 1); Odoo makes it 0 (`purchase_order_line.py:177-184`). No bill or Billing Status is wrong. Options:
    (a) workflow A writes 0 unless the order is a Purchase Order, and the Status-change workflow C works the lines' To
    Bill out again — two published workflows edited; (b) leave it. **Recommend (a).**
27. **A new line takes no Unit and no Taxes from its product**; Odoo fills both (`:402`, `:153`). Sales' Order Lines
    fills its Taxes from the product's Sales Taxes, but not its Unit either. Options: (a) fill both — the Taxes from
    the product's Purchase Taxes, the Unit from the product's Unit — with whatever controls that needs on Purchase
    Order Lines; (b) the Taxes only, as Sales does; (c) leave it. **Recommend (a).**
28. **The tax picker was changed already** (only active purchase taxes, as Sales offers only sales taxes) after the
    browser showed two *10% G* — one Sales, one Purchases. **Seen in the browser:** the picker offers exactly the four
    active purchase taxes (24 test 48, pass).

### Found while fixing 26–27 (14 Dec 2026, late) — 29 answered: deleted

29. **An empty leftover workflow**: *ZZ obsolete – Purchase Order Lines: To Bill (one line), empty leftover of a
    rolled-back build* `6b1ff9c9a7d279fdd1bd054a` — disabled, no steps, left by a refused hap-cli build. Options: (a) delete it; (b) keep it
    disabled. **Recommend (a).**
30. **One browser look (24 test 53):** done by the owner — Unit *Units* and Taxes *10% G* filled from the product; a
    line can carry more than one tax, as in Odoo.

### The tax on a new line (14 Dec 2026, late) — your choice: try it on Purchase and Sales; 32 answered: deleted

31. **Purchase: done and seen working** (Tax 29.00 / Total 319.00 before saving). **Sales: put back** — a line inside
    the order's table filled the tax only after the save, so the change did nothing there; its helper was renamed *ZZ
    obsolete*, then deleted (32). **Invoice Lines: nothing to do** (you confirmed, 14 Dec) — its taxes have no default, so they are always picked and
    already show live; and its lines sit in the invoice's table, where this fallback does not act.
32. **Delete the hidden helper on Sales' Order Lines** *ZZ obsolete – Tax rate (first tax)* `6b200122050e3b2a11d0d0f5`? Options: (a) delete;
    (b) keep, hidden. **Recommend (a)** — nothing reads it. **Done:** deleted on your word (see the table at the top).

## TEST records to delete

**Kept (user, 21 Dec 2026: "测试数据 不需要删").** The test data stays in the app; nothing listed below is deleted, and the steps that delete it are not run.

The hand-off builds left **none**; the three CRM test records in hand-off 14's worksheets are someone else's
(decision 18). Everything below was made by this run, on 14 Dec 2026. Delete the bills' lines and
the bills first, then the order lines, then the orders; workflow D will run on each deleted line and change
nothing that matters.

| Worksheet | Record | Id |
|---|---|---|
| Invoice Lines | 3 × 900.00 *TEST [MYS-ONSITE] Onsite Support Day* (bill of P00002) | `4cbc879c-3738-4e36-b003-4e0313b9cc3d` |
| Invoice Lines | 6 × 290.00 *TEST [MYA-MOUSE] myMouse* (first bill of P00001) | `b526d5ba-18a9-40ac-b481-661258daa454` |
| Invoice Lines | 4 × 290.00 *TEST [MYA-MOUSE] myMouse* (second bill of P00001) | `68a82070-47b3-4117-8815-c84e607f8b86` |
| Invoices | Draft Vendor Bill, Source Document P00002, 2,700.00 (no owner) | `9c485014-ebe9-451f-b956-77323899d313` |
| Invoices | Draft Vendor Bill, Source Document P00001, 1,914.00 | `613435b7-bfbf-404d-aaa6-43f0ce836232` |
| Invoices | Draft Vendor Bill, Source Document P00001, 1,276.00 | `a9aa3bfb-97fe-46e7-a448-e6c6762e0161` |
| Invoices · Invoice Lines | Draft Vendor Bill from P00003 (5 × 0.00, made by the owner's Create Bill) and its line | `d1196d04-4943-4ef2-bc7e-62d63c3d60d0` · `b4665b01-6057-4920-bd79-7ab2c619b15d` |
| Purchase Order Lines | *TEST [MYA-MOUSE] myMouse* (P00001) | `622edb1e-e1af-4b7b-a3c5-81f8115b9cf4` |
| Purchase Order Lines | *TEST [MYS-ONSITE] Onsite Support Day* (P00002) | `11fd6c46-e255-4f8b-99cf-d6870021477f` |
| Purchase Order Lines | *TEST line with no product* (P00002, now a note) | `96e78b12-178c-4fc3-a136-c610c747fd92` |
| Purchase Order Lines | *TEST note: deliver to the Shah Alam office* (P00002) | `b94e9f11-4f88-4f41-a959-89ec27423c96` |
| Purchase Orders | **P00001**, Vendor Reference *TEST Purchase 24 - order 1* | `807ee541-cf8c-4f32-a2ba-de18a534ea61` |
| Purchase Orders | **P00002**, Vendor Reference *TEST Purchase 24 - order 2* | `e5088479-bacc-41ba-882b-68953eb01630` |
| Stock Moves | 3 × *TEST [TEST-PUR-RCPT] TEST Purchase receipt item* (WH/IN/00386 Done, WH/IN/00387 and WH/IN/00388 Cancelled) | `791e3a1c-6bec-4af8-a9d8-9059185e8852` · `38c7b1dd-5f49-4a03-9750-e5555cc09b66` · `1c98a2e5-7f7f-4eaa-b681-8e2962448e65` |
| Transfer | **WH/IN/00386** (P00003, **Done** — validated by the owner) · **WH/IN/00387** (P00004, Cancelled) · **WH/IN/00388** (P00004 confirmed again, then Cancelled) | `432ae7e6-6fd8-4795-8e01-f60767987f64` · `e5e7666f-db18-455f-a482-bc9a412fa5e7` · `64993418-6c8d-4d3e-9d77-b7a9990a0c6e` |
| Purchase Order Lines | *TEST [TEST-PUR-RCPT] …* on P00003 (5) and P00004 (2) | `0d5d8945-9762-4d1b-b580-dc535725d0a6` · `7dd3db0d-4a63-4188-9259-1b55a2523290` |
| Purchase Orders · Purchase Order Lines | **P00005** (*TEST Purchase 24 - order 5 (services only)*, Cancelled) and its line *TEST [MYS-ONSITE] Onsite Support Day* | `011ca266-6bc4-4455-a60d-460f8e4436f7` · `c1cfd3ac-bf04-4cc0-85aa-6b0e71dbb858` |
| Purchase Orders | **P00006** (*TEST Purchase 24 - order 6 (fiscal position from the vendor)*, RFQ, no lines) | `1c395976-69ee-4603-9213-c7874338f524` |
| Purchase Order Lines | three on P00006: *TEST [MYA-MOUSE] myMouse (Unit and Taxes from the product)*, *TEST API line: myMouse (workflow X)*, *TEST API line: Onsite Support Day (workflow X, To Bill on an RFQ)* | `f73577f6-bab6-4749-9b83-1c1dd70b1034` · `f88beed7-84ac-4f4b-a6b0-bdfbd96af722` · `f17f690e-9e80-4940-bc83-c1cf2f4fe10c` |
| Order Lines (Sales) | the owner's test line on quotation S00154: myMouse, 379.00 + 37.90 | `67de3cd8-34fa-4c50-b52a-80da385f932f` |
| Contacts | *TEST Purchase vendor with a fiscal position* (Foreign Trade) — delete after P00006 | `c8ab9ba0-1a66-4054-a39a-44706f87dacf` |
| Purchase Order Lines (deleted) | *TEST line to delete (workflow D)* on P00001 — deleted for 24 test 25, in the recycle bin | `a1d0be86-df12-4cd1-8891-fba8dd6c908d` |
| Purchase Orders | **P00003** (*TEST Purchase 24 - order 3*) · **P00004** (*… order 4*) | `f5534bed-95ec-42c7-8a12-c107beb13e81` · `c30b837d-e19d-4201-b841-b7c55a92c4ea` |
| Stock Move Lines · Stock · Stock Ledger | WH/IN/00386's move line *SML/00504* (5, Done); the TEST product's two stock rows (Vendors −5, WH/Stock +5, value 0.00); its ledger row (On Hand 5) | `6bcd8d66-2c00-4211-b977-10f7a5f2c336` · `8674275c-efd6-4dcc-a7a7-e4082566d496` · `eac8146b-b7f7-4de8-96c2-a030643aeab5` · `4d6517e8-e2a9-45de-b1ac-1494d3b4b283` |
| Product Variants · Products | *[TEST-PUR-RCPT] TEST Purchase receipt item* (cost 0, not for sale) | `217b0b25-0f47-4856-bac7-1b965260d2d5` · `e9a8ebce-3711-4f66-b9df-3be55c8e5033` |
| Payment Term Lines | 10 Fixed, on *TEST does not add up* (its 100 % Percent line `66710192-0c77-435b-afb0-a38e9b784d06` was deleted for 10 test 27, decision 24 — in the recycle bin) | `bed1e72f-45ad-4ac3-bf2b-160f83f0c5c1` |
| Payment Terms | *TEST does not add up* · *TEST term with no line* (both archived) | `bc7bc41b-5619-4f96-82be-1a68eca26c78` · `37265abf-edc6-45c5-a56f-7ec0f56033a5` |

WH/IN/00386 is validated, so its move line, stock rows and ledger row (above) are posted stock; deleting them is for
the Inventory owner to sequence. No journal item was booked by any of these (Journal Items checked for 14 Dec 2026).
Not ours, for decision 18 (all listed in `LIVE-STATE.md` › *TEST records left by hand-offs 01–23*), among them the Inventory QA products `17fc6c38-7c32-451f-87b3-813eb2cbdbc2`,
`d48a8008-14e3-4c52-8465-308536af830a`, `64e7cce7-1f3d-4194-88dd-471e1a7835be`, `83cfeb81-fbde-4351-9d8d-9f5e9d8ac899` and
their variants `d8ef1719-adf4-43f7-a02d-fb52d97a39bb`, `2fd3cd84-16bd-4089-8f0c-91aa1986d397`,
`c20b992d-d59e-453c-8112-8d94d7deb7f1`, `1449e289-dca1-4554-8bc8-75ecaf5d8f2e`.
