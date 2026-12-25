Travis asked for a check of all custom buttons in EMS, then for the plan to be used on all of them.

**In the app, live since 26 Dec, 00:05**
- Every button has a colour with one meaning (next step, finish, helper, activity, careful, stop) and an icon. Before, 223 of 342 had no colour and 315 no icon.
- One order on 45 worksheets and 230 views, also above ticked rows; 14 worksheets have menus. A transfer goes from 12 buttons to 5, an invoice from 11 to 7.
- Five buttons that work on ticked rows left the record page. The old *Create Bill* no longer stands beside the right one.
- Seven hidden leftovers wait for Travis's word before they are deleted.
- Operation Deck: *Check an Import File* names the rows that are already there, doubled or without a name before an import.

**Here**
- `nocoly/worksheets/45-buttons.md`: rules, findings, roles, how HAP keeps it
- `nocoly/build/buttons.py`: `check`, `look`, `order`, `roles`
- `nocoly/artifacts/ems-buttons/`: the page with all buttons
- `nocoly/deck/`: the source of the import check
- BUILDING, DECISIONS, CLAIMS and the index in CLAUDE.md

**Checked:** `buttons.py check` finds nothing left to change; 339 buttons and 230 views read back with nothing else moved; no workflow was switched by it; 280 screens of the six touched deck modules without a fault. The buttons as they were before are on the branch `ems-settings-backup-2026-12-25`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01JA1QJZVxtkpmrLZCEi6qWC
