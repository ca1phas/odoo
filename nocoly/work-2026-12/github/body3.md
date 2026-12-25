The state of EMS on the evening of 25 December 2026, for everybody who builds in it. Only documents, data and sources: nothing here runs in EMS by itself.

**Dates (new rule of Travis)**
- Every date is shown as *DD/MM/YYYY*, every date with a time as *DD/MM/YYYY hh:mm:ss AM/PM*, in English. `nocoly/DATE-FORMATS-2026-12.md` says what was changed, how it was tested and what cannot be changed.
- `nocoly/build/date_formats.py` checks all date fields and charts (`check`) and puts new ones right (`fields`, `charts`).
- `nocoly/BUILDING.md` › *Dates*: what a workflow now reads from such a field.

**Roles**
- All 30 roles are set as planned, the role *CEO* is added and tested, no members were added: `nocoly/worksheets/44-role-plan.md` (section 8: the test as seven roles) and the page `nocoly/artifacts/ems-role-plan/index.html`.

**Source code of every plug-in and own screen**
- The source of the sixteen Odoo-like pages is in `nocoly/deck/`, with a guide for changing, checking and showing a version.
- The *Point of Sale* view plug-in is brought up to the version EMS loads (1.0.2, compared byte for byte).
- `nocoly/screens/`: the code of the seven own screens (till, sales reports, scan screen, product availability, ZPL files) as it is live, and `get.py`, which makes the copies again.

**Also**
- `USER-FLOW-TEST-2026-12.md` and `repairs.json`: both small points on WMSB-B5 done, every change of the dates listed with the version before.
- `CLAIMS.md`: the two claims on roles and dates are gone; five things seen while testing are handed to Inventory.
- `DECISIONS.md`, `CONTEXT.md`, `CLAUDE.md` and `build/ids.json` brought up to date.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01JA1QJZVxtkpmrLZCEi6qWC
