Description of the issue/feature this PR addresses:

The log of the repairs that followed the user-flow test of 24-25 December, so that everybody who builds in EMS can see what was changed, what is still open and what Travis decided today. Only notes, a data file and the result page; nothing of Odoo is touched.

Current behavior before PR:

- `USER-FLOW-TEST-2026-12.md` still marks 224 findings as open.
- Nothing says which workflows, fields, views and roles were changed in the live app today, or how to go back.
- The questions in `CLAIMS.md` have no answer.

Desired behavior after PR is merged:

- Every finding shows its state; the words the colleagues wrote in the list are kept.
- `artifacts/ems-user-flow-test/repairs.json` holds each repair in full (what, what is left, how it was tested, how to undo it) and every object that was changed, with the version before.
- The result page shows the state of each finding and can be filtered by it.
- `CLAIMS.md`: what is being worked on, the answer to Inventory, a request to close the till session POS/2026/00040, the roles that were changed, the workflow runs of December, the new worksheet *Operation Deck*.
- `CONTEXT.md`: the decisions of 25 December. `BUILDING.md`: four things learnt on the way.
---

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01JA1QJZVxtkpmrLZCEi6qWC
