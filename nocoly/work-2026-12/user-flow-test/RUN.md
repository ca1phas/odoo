# Evening run, 24 December 2026 (goes with GUIDE.md sections 2, 3 and 5)

You take over from an earlier tester. Everything is on disk; the app holds the records made so far. The run was paused at 18:33, went on at 20:55, stopped again at 21:40 and goes on now (about 21:50).

**Start:** `cd /tmp/claude-0/s/904649822862/scratchpad/uat`, then `./ctx.py <module>` (verdicts, findings, records, last steps), `./flow.py <module>` (what is left), `./flow.py <module> <flow> [from step]` (the work list of one flow).
The first step you do may already have been done in the app when the run was cut off: look before you make anything twice, then log it.

**Stay small.** Every call re-reads all you have printed so far, and the last run used up the user's limit that way.
- One `./e` call does a whole group of steps, logs them with `ems.step`, and prints only what decides pass or fail (under about 1,200 characters). No `readForm()` dumps, no whole JSON, no lists of more than 15 rows.
- `./wf.py … | grep` or `| head -40`; never a whole `--detail`. Notes: grep for one word, only to find out whether something is a recorded decision.
- Look at a screenshot only when text does not settle it.
- Do not read sheets/, snap/, addons/ as a whole; the flows already carry their expectations.

**Quality first all the same.** Log every step with what you really saw. A failing step is repeated once with a fresh record; then find the cause (workflow step, rule, field setting, with id and owner). Go on with the rest of the flow another way.
After every flow: `./hist.py --since "<start of the flow>" --module <module>` and `--ws <other worksheets it wrote to>`, then add the flow and its findings to `verdicts/<module>.json` (keep what is there, next free number, valid JSON: check with python3 -m json.tool).
`repeat` in a finding must let a stranger see the fault again: exact worksheet, values, button.

**Stop** at the end of a flow once you have logged about 45 steps or made about 90 tool calls, or when no flow is left. The next tester goes on from the files. Leave nothing half done: no open till session, no unsent form, Travis in no test sales team.

**Known already, refer to it and do not investigate again**
- A contact or address cannot be saved with a Company, and people under a company cannot be edited: Contacts rule `6b2c902a60452c88e55990f3` (SALES-B1, MASTER-B1).
- A new activity's typed due date is overwritten (MASTER-B2).
- A new price on a confirmed purchase line makes a receipt nobody ordered (PURCHASE-B5).
- A sales order line without Description is a recorded decision (OWNER-DECISIONS.md).
Changed today by colleagues, 16:54 to 20:36: *Inventory Sub - plan reservation lines*, *Inventory - prepare ledger lines*, *Order Lines: price from the pricelist*, *Purchase - The taxes of a line follow the fiscal position*, *Inventory - a new balance gets its next count date*, *Inventory Sub - the name of an operation type of a renamed warehouse*, a new rule on Journal Items (*The account and the partner are typed while the entry is a draft*).

The date may turn to 25 December while you work: write dates in full. Use only the `./e` helper as browser; install nothing, open no other browser, use no git, change no configuration, send nothing out.

**Several testers per module (since 00:55).** Long modules are split; `flow.py` shows only your part. A flow it does not know is with another tester: leave it. Records made by the others are listed by `./ctx.py <main module>`; use their set-up, but count, buy, sell, make and value only products of your own.
**Quick and right.** Start with `./e --restart <your tag>`: a browser that was open for hours is slow. Wait for a result with `api.wait`, not with fixed pauses, and do the next independent step meanwhile. A time-out is a slow machine until the same step fails again after a reload: never judge a flow by a time-out.
