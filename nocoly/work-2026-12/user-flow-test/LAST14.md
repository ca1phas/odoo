# The last 14 jobs of the user-flow test (25 December 2026, from 22:40)

Travis (the user) looked at the page of the test, which says 14 jobs have "something left", and wrote: 「解决掉14」 - finish these 14. So this time nothing may be left over: what was
noted under `left` is the task now. Where the platform cannot do a thing directly, find another real way to the same result for the user, small and simple.

**Read first:** `FIX-GUIDE.md` (rules, how to change, test and log), `GUIDE.md` sections 2 and 3 (records, the browser helper), the finding itself (`./todo.py <lane> <ID>`; give the lane named below), its last log line (`left`).
All rules there hold (EMS only, delete nothing, nothing leaves the app, no notice to colleagues, no roles, no Select Role, own `TEST UAT …` records, no `force=True`, no git, nothing written to /home/user/odoo, no sub-agents).

**New since the guides were written**
- Dates: a workflow reads a Date as `2026-12-25 00:00:00` and a Date & Time as `2026-12-25 18:30:15`. Every new date field gets showformat `DD/MM/YYYY#EN#`, showtype `3` (date) or `6` with hour12 `1` (date and time). A date in
  a sentence is written DD/MM/YYYY, a time hh:mm:ss AM/PM (`/home/user/odoo/nocoly/BUILDING.md`, last section, *Dates*; the function `dmy` in `../dates/texts2.py`).
- Worksheets renamed: Transfer = Transfers, POS System = POS Terminals. The menu was arranged anew (FIX-GUIDE knows).
- A new function field is empty on old records until its expression is changed once and saved (BUILDING.md).
- The test browser cannot show messages that a workflow sends to the screen (type 17). The run history shows that the step ran.
- `flows.jsonl` + `flows2.jsonl` in `../dates/` hold every workflow with all its steps as of 19:00 today (one per line: id, name, on, nodes[{id,type,name,d}]): quick to search; read the live one before you change it.
- Teh Li Wei tests the module Inventory these days and may be online. Look at the last publisher and time; if one of their workflows was published in the last 30 minutes, wait or take another item.

**Work fast and small.** No command longer than about a minute; several independent reads in one call. One browser per lane, no second one.
**Test like the second testers did:** the finding's own steps with fresh records, one ordinary case that worked before, then the run history (`./hist.py --since … --wf …`). Log each finding with `log_fix(…,'done',…)`; `left` stays empty or
names only what is no longer a fault for a user.

## Lane A - browser tag `crm` (log lanes: crm, service)
1. **CRM-G2** (CRM-01): when a sales team is saved with a person who is a member of another active team, that person is taken out of the other team (Odoo: sales_team/models/crm_team_member.py:191-213) and whoever saved is told in one notice which
   teams changed. The step that subtracted members ran without effect. Try the write on a trial workflow of your own with two `TEST UAT CRM` teams first: a code step that works out the list of the members who stay, and the update step taking the
   field from it; look in `flows*.jsonl` how other workflows write a member field from a list or a code step. Archived teams are left alone; a team that is taken out of the archive counts like a saved one. No endless loop.
2. **CRM-B8** (CRM-10): HAP can make an event in a person's own Nocoly calendar but not move or delete it. So stop making copies that go wrong: switch off *Create Calendar Event for Meeting Activity* (6ab22767a2c872a5c139db77), keep the view
   *Meetings Calendar* as the calendar that is always right, and give the person what the copy gave them, a reminder that follows the meeting: a workflow started by the date *Meeting Start*, 15 minutes before (Odoo's usual reminder), for meetings that are
   not done and not cancelled, one notice to the person the activity is assigned to (subject, time, customer or document). Prove: a meeting moved from soon to later gives no notice at the old time and one at the new time; a cancelled one gives none.
   Change the description of *Meeting Start* accordingly (plain words for users).
3. **SVC-06, step 3** (no finding id: log it as `SVC-G11`, lane service, kind of a gap): the repair itself says which part is missing. Odoo: repair/models/repair.py `parts_availability` / `parts_availability_state` (Available, Exp <date>, Not Available; only while Confirmed or
   Under Repair and when there are parts). Show *Parts Availability* on the form and in the lists of Repair Orders, and per part in the table Parts (its stock move's state, in words a technician understands), including which part is missing. Prefer look-ups, roll-ups and a
   function field to a workflow if they follow by themselves. Prove with the job's own steps: one part in stock, one not; then the missing one is counted in and the repair says Available.

## Lane B - browser tag `wms` (log lanes: wmsb, wmsc, mrp, wmsz)
1. **WMSB-B7** (WMS-14), log lane `wmsb`: a next-step transfer must never stay Ready with nothing reserved. Make it certain, not only rarer: no two reservations of one transfer at the same time (for instance a hidden marker on the transfer that the first one sets and
   clears, and the second look waits for in short steps, each code step at most 8 seconds, with a new look in between), and at the end of either way the status follows from what is really reserved: nothing reserved and something still wanted = Waiting. The workflows: 6ac628f6f43c1c6efbfc45cd,
   6afc6b3d13d72f8ee4cd4ee6, 6b2b35e7e4b29d3f7d1587d0. Never use the code test on a published step (it changes the live step at once). Prove with 20 or more receipts in the two-step test warehouse URY, several within a few seconds, and by reading every transfer afterwards.
2. **WMSC-B1** (WMS-12), log lane `wmsc`: ordering works. Left: each scrap leaves an inactive one-time reordering rule behind. Use an archived one of the same product and place again instead of making another, here and in the button *Replenish* (6b2bcd97f628c04aa3ab1f55) if it does the same.
3. **WMS-24, step 10** (WMS-24): clean up what that job left: archive the automatic rules REO/00121, REO/00122, REO/00128, cancel the draft request for quotation of `Z Nut`, cancel open `TEST UAT WMS` transfers and batches of the testers' own that nobody needs. Look at each record first; only `TEST UAT` records.
   Li Wei still tests WMS-B5, WMSD-B2, WMSD-G1, SALES-B8, SALES-G1, MRP-B13, MRP-B19: leave the records those findings name. Write what you did into `results/wmsz.jsonl` style in your report; I put it into the page.
4. **MRP-B19** (MRP-13), log lane `mrp`: finish it. (a) fill *Lots Used* and *Lots Made* once on the orders that were done before (85, WH/MO/00187 among them; the user's word covers records of colleagues: these two hidden-until-filled fields only, no other change, no workflow started by it that tells anybody anything);
   (b) lots of by-products and of unbuild orders are named too; (c) more than 100 lots in one order and one lot taken from two shelves come out right; (d) *Produce All* pressed a few seconds after Ready ended without producing and without a word (run 6b2e307affa867db917d8237): find out why, and
   make it work or say why not.

## Lane C - browser tag `project` (log lanes: project, master)
1. **PRJ-B19** (PRJ-11): (a) give the 61 projects made before 13:32 today the hidden marker, so that a copy of them stands on its own too (the user's word covers projects of colleagues: the hidden helper field only; see first which workflows listen to it, nobody may be told anything);
   (b) a project without time recording that an order makes gets it as well; (c) a copy starts in the first stage, as in Odoo; (d) copies made earlier that still share an account: only `TEST …` ones, give them their own account, list any others.
2. **MASTER-B25** (MASTER-16): a value imported without its attribute must not stay as if nothing were wrong. An import starts workflows, so: a workflow on Attribute Values when a record is added with an empty *Attribute*, a wait of a minute (values made together with a new attribute get theirs in that time), a second look, and
   if it is still empty the value is archived and whoever made it gets one notice that names it and says what to do. Prove with a file without the column Attribute, with a value made together with a new attribute (stays), and with an ordinary new value.

The other jobs (CRM-12, POS-09, POS-17, WMS-04, FIN-22, MASTER-B26) are done by the main session.

**Report at the end** (at most 30 lines): per finding what works now, objects changed with ids and version before, what you tested and saw with record names, failed runs, anything left.
