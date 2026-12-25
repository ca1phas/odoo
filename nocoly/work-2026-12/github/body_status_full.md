Description of the issue/feature this PR addresses:

The state of the user-flow test of 24-25 December after the repairs. Only notes, a data file and the result page; nothing of Odoo is touched.

Current behavior before PR:

- The list and the result page show the state of 16:54, with 32 findings still open.
- `CLAIMS.md` still holds the claim for all repairs, and an answer to Inventory that is out of date.

Desired behavior after PR is merged:

- `USER-FLOW-TEST-2026-12.md`: every finding shows its final state, with a table per module. The remarks of the second test by Inventory are kept.
- `artifacts/ems-user-flow-test/`: the page shows how each of the 191 jobs stands now (53 worked from the start, 124 have all their findings repaired, 14 have something left) beside its result on the day of the test. `repairs.json` holds all 233 repairs and every object that was changed.
- `CLAIMS.md`: the claim for the repairs is released, the answers are up to date, and there is a new claim for the display of dates, with what a builder of workflows should know about it.

---

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01JA1QJZVxtkpmrLZCEi6qWC
