# EMS user-flow test, 26-28 December 2026: where the run stands (read this first to go on)

**Request (Travis, 26 Dec, edited 12:54):** split EMS into modules by the usual kinds of business software; one agent per module writes end-to-end user flows as a complete set of tests; test each flow and say which are satisfied, partly, or have a bug.
Watch the weekly and 5-hour usage; run without a break until the weekly reset on Monday 28 December, 10:00 (UTC+8). **Repeat the test to ensure system stability.** At 13:00 he added: "is there anything you haven't tested? include the test to something new".
**Repairs:** verdict first ("as found"), then a bug may be repaired under his standing rule of 19-20 December (fix errors of an EMS test run directly, no approval), one object at a time with `fixlib.py`, claimed in `nocoly/CLAIMS.md`, tested again, shown in the result as "found, then repaired".
**Allowed at 14:10 ("yes, test the emails, signature link and e-invoices too"):** e-mails to his own address only (it stands in `own.json`, never copied to the repository; scripts say `T.mail`), the signature link of an own test order, e-invoices to LHDN Pre-Production only. Not Stripe, no other address. Flows E2E-NEW-31 and later, about 15 mails, at most one repeat; then look in his mailbox whether they arrived.
**Decided by Travis, 14:15:** the company's registration and tax numbers may be public ("no need, it can be shared to public"); nothing is hidden, do not ask again. Numbers of people stay masked.

**Workspace:** `/tmp/claude-0/s/540252497051/scratchpad/uft`. Copy in the repository (public): `nocoly/work-2026-12/e2e-26-dec/`, made by `./save.sh "message"` (looks for private data, commits, pushes). New machine: copy it back, `./snap.py`, `python3 build_modules.py`, then go on.

| Piece | What it is |
|---|---|
| `fl` | store of flows with coverage check · `t` runs a flow's script in a browser · `bad.py` failed workflow runs of a flow · `vd` verdicts and findings · `meter.py` plan usage and HAP workflow runs · `cost.py` cost per agent |
| `again.py` | replays stored scripts with new records, no agent needed: `./again.py <tag> --round 3`; `--table` = what came out differently |
| `sweep.js` | opens every view, page, new form and one record of every worksheet: `node sweep.js 0 2 <round> view,page,form,record` (resumes) |
| `ledger.py`, `totals.py`, `never.py` | health of books and stock (10 s; compares with `health/ledger-base.json`) · every total against its records (1 min) · workflows that have not run since a time |
| `GUIDE-FLOWS.md`, `GUIDE-TEST.md` | what the flow writers and the testers follow |
| `flows/ tests/ results/ verdicts/ rounds/ state/ made/ sweep/ health/` | flows, scripts, every step, verdicts, replays, ids of what was made |

**Result page (private to Travis):** https://claude.ai/artifact/BvaGEhDXuoXz7wJuiWx7PR, slug `58764e26-495a-4cca-849f-9b21ac7a4174`; refresh: `python3 page/report.py`, then publish_files index.html + data.json with slug and base_version. The same page to open from disk: `nocoly/artifacts/ems-e2e-test/index.html`.

**Limits:** testers stop by themselves at 92 % of the 5-hour allowance, 97 % of the week, 1,350,000 HAP workflow runs (`limits.json`). 1 % of the 5 hours = about 3.40 dollars list price, 1 % of the week = about 20. Page loads use a whole core each: 5-6 testers at once and nothing else heavy.
**Agents:** type `ecc:e2e-runner`, model opus; a tester gets about five flows. A POS till can have only one session, so POS testers run one after the other.

## Order of the testers (flows in brackets must be done first)
purchase 01-06 · purchaseb 07-12 [01] · purchasec 13-18 [01] · crm 01-05 · crmb 06,07,09,10,11 · crmc 12-15 then 08 (alone: it changes the sales teams) · pos 01-05 then posb 06-10 then posc 11-14 then posd 15-19 · service 01-05 · serviced 06-09 [01] · serviceb 14,10-13 · servicec 15-19 [14]
sales 01-05 · salesb 06-10 [01,05] · salesc 11-15 [01,05] · salesd 16-19 [01,09] · master 01-06 · masterb 07-12 · masterc 13-18 · project 01-06 · projectb 07-12 [01,06,04] · projectc 13-18 [01,02] · mrp 01-07 · mrpb 08-14 [01] · mrpc 15-21 [01,18] · hr 01-05 · hrb 06-12 [01-04] (08 only 26-28 Dec, 11 until 29 Dec) · hrc 13-20 [01-04,08,13] (18 only 26-28 Dec)
finance 01,02,04,03,05 · financeb 06-11 [01,04] · financec 12-17 · financed 18-22 [15] · wms 01-05 · wmsb 06-11 [01] · wmsc 12-17 [01] · wmsd 18-24 [01]
extra: 01-07 evening half today 16:00-23:00, morning half tomorrow after 09:00, both again Sunday evening and Monday morning · 08-17, 21-24, 29, 30 any time · 18-20 phone · 25-28 company switches at night, no sales or purchase replay during 27 and 28. **The night flows of extra need their evening half before 23:00 on 26 December.**

## Log
- 26 Dec 12:36 start; plan 0 % of 5 hours, 64 % of the week; HAP runs 968,362 of 1,500,000.
- 12:41 snapshot: 210 worksheets, 27 pages, 1,348 workflows. 11 modules, the same as on 24 December, and since 13:05 a 12th set "never tested before".
- 13:00 health before the test: books balance (4,234,381.63 on both sides), all 5,241 stock balances equal their movements, 214 of 230 totals right, 1 to look at (POS Orders › Total Items of two refunds), 15 cannot be checked. 8 of 1,299 live workflows have never run.
- 13:09 first tester (purchase); 13:16 crm, pos, service, serviceb.
- 13:14-13:24 flows written: crm 15, sales 19, pos 19, purchase 18, mrp 21, service 19, hr 20, project 18, master 18; finance, wms and extra are being written.
- 13:24 all 26 dashboards draw (15 s at most). The sweep of views, forms and records was paused at 26 of 740 to leave the processor to the testers.
- 13:32 the helper moves inside the app instead of loading it anew (5 s instead of 13 s a page under load); a screen check that fails is read once more after a full load.
- 13:36 all flows written: 213 in 11 modules (about 2,200 steps) and 30 of the new set (254 steps). Testers running: purchase, purchaseb, crm, pos, service, serviceb, sales, finance, wms. An agent builds the result page in `page/`.
- First verdicts: PUR-01 and POS-01 satisfied, SVC-14 partly (*Folded in Kanban* of a vehicle state does nothing).
- To look at (from the writers, not proved): Public Holidays has no 1 January 2027; *Price to Compare (MYR)* is 0.00 for quantity 0 and so ranks as cheapest; a journal's *Communication Standard* seems to have no effect; *Repair - Create Invoice* seems to ignore only cancelled invoices, not credited ones; about 600 shown texts have no Chinese in the dictionary file.
- 14:05 result page made. A tested flow costs about 3.80 dollars so far (target 2): each tester looked everything up again. Since then `./fl forms <module> <FLOW>` prints the forms of a flow, and an agent writes `COOKBOOK.md` from the proven scripts; next testers get both.
- 14:10 set "What leaves the app" allowed by Travis; an agent writes its flows (topics NEW-G30 to G35).
- 14:04:08 the run of E2E-FIN-02 (customer invoice, money in two parts) was stopped "by the user or by the app". Travis, 15:45: "yes, run Finance flow 02 again": started again at once (tag financeb: 02, then 06, 07, 08, 11).
- 15:26 testers do not replay any more (they waited for minutes and read everything anew: a third of the cost); the machine does it when the testers pause. 15:10 repaired helper live (`c.refused` and `ems.press` had been too kind): all earlier passes are proved again by round 2.
- 15:22 39 of 251 tested. Finished testers: purchase 01-06, service 01-05, serviceb 10-14, finance 01,03,04,05. Running: purchaseb, crm, pos, sales, wms, servicec, extra (31-38), mrp 01-05, hr 01-04 (Sonnet, to compare the cost). New testers only after the 5-hour reset at 17:30; night flows E2E-NEW-01 to 07 first.
- 15:30 repeats stopped (load 21): round 2 so far PUR-01, SVC-01, 02, 10-14, all the same as the first time; PUR-02 and 03 thrown out (`health/discarded`) and to be done again.
- To repair later: E2E-SVC-B4 (guard against a double press compares only person and time, workflow 6aa9f89b4f2a99acac043704, step *Is it a second click?*; the same pattern in Order Confirm, Cancel, Open Session, Create Bill, Pay, bank Validate).
- 15:36 wms 01-05 done (3 satisfied, 2 partly). Reusable transfer helpers of that tester: `wmshelp.js`. Names of the two warehouses: state of E2E-WMS-01 (never run it again).
- 15:40 E2E-NEW-31: the mail of quotation S01028 arrived in the owner's inbox at 15:21, one recipient. The drawn signature cannot be stored from this cloud browser (*token parse error*, BUILDING.md 1829), so the owner is asked to sign S01028 on his phone; afterwards read Status (must be Sales Order by itself), Signed By, Signed On, Signature. The link stands in the record and in his mail.
- 15:46 the cloud machine restarted (files stay, processes die). The repeats run by themselves now: file `LANES` ("1:2" = lane 1 does round 2; "2:2,3" on a new line = a second lane); every `./t` and `./lanes.py` start a dead lane again; the file NOLANE stops them. Repeats wait while the load is over 8.5 or less than 3 GB are free.
- 15:50 51 of 251 tested (39 satisfied, 5 partly, 7 bug). Finished testers: also crm 01-05, pos 01-05 (`lib/till.js`: how to drive the till), sales 01-05, wms 01-05. Running: purchaseb, servicec, extra, mrp, hr (Sonnet: 1.79 dollars for the first flow and a half), financeb. Repairs wait: SVC-B4 (guard of Confirm), POS-B1 (scan after a tap), POS-B2 (delivery of a sale of services only), CRM-B1, SVC-B2, SVC-B3.
- 15:58 Travis: "enhance all the email template please then re trigger again then I will sign using new email". Shared design in `mail/design.js`; quotation and order confirmation live since 16:05 (undo: `undo('6ab0aac1789584ded3230fe1','6b2bc749fde3866cd88adc80')` in fixlib); sent again to him at 16:06, arrived 16:07, layout intact. An agent does the other 16 mail steps. The tester of E2E-NEW-31 to 38 holds all flows that send mail until they are live: then write to that agent.
- Waiting: his signature on S01028; then read Status, Signed By, Signed On, Signature.
- 16:09 Travis signed S01028 on his phone: confirmed by itself, confirmation mail arrived, link closed. Steps 6 and 7 of E2E-NEW-31 are passed; its verdict stays bug (B1 expired offer can still be signed, B2 cancelled or confirmed offer still offers Accept & Sign).
- 16:12 Travis: "print template (PDF) also need to redesign. Please check". 42 templates on 20 worksheets, 37 of them Word, three unrelated styles. All live files saved in `print/old/` (undo: `hap --profile nocoly worksheet print-template replace-file <worksheet> <template> --file print/old/<id>.docx`). An agent does phase 1: common look, 12 customer and vendor papers as files, Quotation and Sales Order live, real prints in `print/real/`. Then show Travis, then phase 2 (rest and accounting reports; labels stay).
- 16:15 hr 01-04 satisfied (Sonnet, cheap and good: use it for the next testers), service 15-19 (3 satisfied, 2 partly).
- 16:22 Travis: "make all style consistent": one style for all PDFs and all e-mails, passed on to both designers; rules in `print/STYLE.md` and `mail/README.md`. Phase 2 of the PDFs: warehouse, workshop, HR, accounting, till receipt; labels keep size and black, same font.
- 16:42 PDF phase 1 done and looked at: 12 papers in one style (`print/build.py`, `STYLE.md`), Quotation and Sales Order live, real prints right; shown to Travis. Phase 2 running (same agent): invoice totals block, the other ten live, 16 more papers, till receipt.
- 16:36 all 18 e-mail steps live in one design (`mail/README.md`: table, rules, undo), 16:42 the facts of the quotation mail in the common order; none of the 16 new ones seen in a real mailbox yet. Next: a new tester (Sonnet) for E2E-NEW-33, 32, 37, 38, 36 after 17:30 and after the new PDFs of invoice, receipt, purchase order are live, so that Travis sees both; each mail once, own address only. Told Travis of two changed wordings (request for quotation asks for prices and delivery times; invoice says "Please pay it by <date>").
- To tidy: *ZZ obsolete – Fleet Sub - Email the driver of a vehicle* is still switched on; standard texts of the Send windows (Orders *Standard Message*, *Standard Pro-Forma Message*; Refuse Reasons; Recruitment Stages; Reminder Levels) still have the old wording.
- purchaseb 07-12 done: all satisfied.
