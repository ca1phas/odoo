# wms: handover, Monday 28 December 2026, 14:55 (stopped because the owner pauses the work)
**Steady (last two repeats right), 6 of 24:** 02 05 06 07 08 13. **One more right repeat is enough:** 03 09 10 12 14 16 17 19 20 22 23. **Two needed:** 04 11 15 18 21 24. **Never repeated:** 01. (`python3 steady/progress.py wms`)
**Right in round 4.1:** 02, 09, 10, 12, 17, all steps. 18 had 11 of 12. The last right repeat of 16, 19, 20, 22, 23 is older than most of Li Wei's changes of 28 December: they can still show differences.
## Changed scripts (backups of 10:11 in `old/wmsk/`, the texts in `flows/wms.json` are corrected too)
- **All 24, waiting only:** a status after a press up to 300 s, reservations and stock lines 180 s, other figures 90 s, a step 1200 s. That is more than the guide allows for a stock line. Reason: 10:44 to 11:06 the workflows needed up to 3 minutes instead of 5 to 20 seconds. The line form waits for its Date (E2E-WMS-B16). The pattern that strips the mark of a repeat knows "x4.1" now.
- **Proved by a repeat since then:** 09, 10, 12, 17 only. Not proved: all others, also the six steady ones (waiting only).
- **New content without proof:** 18 step 5 (validates the transfer that is Ready first) and step 4 (Priority of the next transfer stays Normal); 21 step 4 (count and scrap apart); 24 steps 2, 7, 8, 9 and 10 (step 10 had no check at all, 8 and 9 compare more figures); 11 (waits for the final number of a box; steps 1 to 7 were right in a normal run); 01 (closes its warehouses). 14 step 1 was right in round 3, 10:54.
- **Shared files:** `lib/ems.js`: a picker finds its line again when the list is redrawn under the click (tried on a small page, old and new). `lib/kit.js`: `T.from` skips a repeat that has `S.alone` (tried). `again.py`: `AGAIN_MAX=7200` (seconds for one flow), `AGAIN_ONCE=1` (no second try).
## Left, and why
- 04, 11: failed because of E2E-WMS-B16 and B15, both repaired; not repeated since. 24: step 2 failed because of B17, repaired. 15: was cut off after 45 minutes at step 12, so it needs `AGAIN_MAX`. 18, 21: corrected, not repeated to the end.
- Stopped repeats left open records of their own (names with x4.1, x4.1b and, from a run of 11, r3): transfers, putaway rules, operation types. They touch only their own products.
## E2E-WMS-01
It can be repeated in any round, not run yet: in a repeat the script sets `S.alone`, so the other flows keep the first two warehouses, and at the end it archives its own two. Each repeat leaves two archived warehouses. For the clean round take it out of `ONCE` in `again.py` and out of `lane.py`. Browsers must have been started after 10:23 on 28 December.
## Causes not written down elsewhere
- 09 steps 11, 12: the rules of a supply route have *Cancel Next Move* off, so after *Cancel Transfer* on the backorder of 12 the branch goes on to expect 30 (Forecast 75, To Order 0), as in Odoo (`stock_move.py`, `_action_cancel`). The 18 that came can stand on two lines (12 and 6).
- 10: *Add a Capacity* brings back what was typed last and not saved. `ems.press` does not clear that, `ems.newForm` does: worth adding to `press`. 17 step 8: a new product has *Purchase* ticked, so the message asks for a vendor price; a second product without *Purchase* tests the other message.
- 12 step 9: goods past their Removal Date have Free To Use 0 since 28 December, 06:30. 24 step 7: "Operations" also stands in the side menu, so the old script clicked there; the tabs are `.tabsHeader .tab`, the filters `.conditionItem`.
## Next command (one line for each lane, in the work folder; then round 4.2 with 09 10 12 17 and, for their second time, 04 11 15 18 21 24)
`export AGAIN_ONCE=1 AGAIN_MAX=7200; ./again.py wmsk E2E-WMS-21 E2E-WMS-18 E2E-WMS-01 --round 4.1 </dev/null`
`./again.py wmsl E2E-WMS-04 E2E-WMS-11 E2E-WMS-15 E2E-WMS-23 E2E-WMS-22 E2E-WMS-20 --round 4.1 </dev/null`
`./again.py wmsm E2E-WMS-19 E2E-WMS-16 E2E-WMS-14 E2E-WMS-03 E2E-WMS-24 --round 4.1 </dev/null`
