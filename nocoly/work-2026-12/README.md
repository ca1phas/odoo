# Work files of 24 to 26 December 2026

Every script and note Claude wrote for Travis in these days: testing EMS as its users, repairing it, building the Operation Deck, setting
the roles, changing the dates and giving the buttons one look. They are kept as they were run, so that nobody has to guess how something was done.

**Look here to see how something was done. Do not run a script again: about 430 of the 1,400 Python files change the live app, and they did their
work once.** What EMS is today stands in the documents one folder up, not here.

| Folder | What it is | Where the result stands |
|---|---|---|
| `user-flow-test/` | the test of 191 jobs and the 233 repairs: guides for the testers (`GUIDE.md`, `RUN.md`), for the repairs (`FIX-GUIDE.md`) and for the last 14 jobs (`LAST14.md`), the helpers, one folder per module | `../USER-FLOW-TEST-2026-12.md`, `../artifacts/ems-user-flow-test/` |
| `operation-deck/` | the plan of the pages (`DECK-SPEC.md`), the state of each part, trials | `../deck/` |
| `point-of-sale-plug-in/`, `point-of-sale-till/` | the work on the earlier plug-in and on the till; `src/` holds a later state of the plug-in that was never shown | `../pos/`, `../deck/src/modules/register/`, `../screens/` |
| `menu-and-roles/` | the new side menu, its icons, the 30 roles and *CEO*, the test with *Select Role* | `../worksheets/44-role-plan.md`, `../build/roles-2026-12-25.json` |
| `buttons/` | the look at every custom button, the trials with its picture, the change of colour, icon, order and menus, the check by role; `deleted-leftovers/`: how the hidden buttons were looked through, deleted and tested on 26 December | `../worksheets/45-buttons.md`, `../build/buttons.py`, `../artifacts/ems-buttons/` |
| `dates/` | the trials and the change of all dates; from the night of 25 December also the check of all totals and the repair of a lot on two shelves (`balances.py`, `all_totals.py`, `m2m_totals.py`, `lotfix*.py`, `twoshelf*.py`) | `../DATE-FORMATS-2026-12.md`, `../build/date_formats.py` |
| `finance/`, `service/` | repairs in Invoicing, bank and tax, and in Repairs, Maintenance and Fleet | `../artifacts/ems-user-flow-test/repairs.json` |
| `role-plan-page/`, `test-result-page/` | what builds the two pages in Chinese | `../artifacts/ems-role-plan/`, `../artifacts/ems-user-flow-test/` |
| `github/` | what writes the documents and the claims; `closing-26-dec/`: the last run (page, list of repairs, ids, backup copies) | the documents one folder up |
| `single/` | short scripts that belong to none of these | |

## Worth using again

- `user-flow-test/fixlib.py`: changes one workflow or worksheet safely. It keeps what was there, changes only what is named, publishes, reads
  back and writes a log. It stops when a colleague has unpublished changes.
- `user-flow-test/lib/ems.js` with `user-flow-test/e`: works in EMS in a real browser as a user does (open, fill, save, press a button, read
  the messages). `GUIDE.md` › 3 says how.
- `dates/all_totals.py`: reads every total of the app (230) and compares it with the records it adds up; `balances.py` does it for the stock. Both only read.
- `user-flow-test/hist.py`: the runs of all workflows since a given time, failed ones first.
- `user-flow-test/wf.py`: shows how a workflow works, step by step.

The scripts expect the folders of that session, `/tmp/claude-0/s/904649822862/scratchpad/`: there `user-flow-test` was called `uat`,
`operation-deck` `deck`, `menu-and-roles` `nav`, `role-plan-page` `roleplan`, `test-result-page` `report`, `github` `pr2`, `point-of-sale-plug-in`
`plugin_work`, `finance` `fin`, `finb`, `finrel3`. They need hap-cli and the profile `nocoly`.

## What is not here

The settings of EMS as they were before each change stand in a branch of their own,
[`ems-settings-backup-2026-12-25`](https://github.com/ca1phas/odoo/tree/ems-settings-backup-2026-12-25): 1,679 copies, with a list that says which
file belongs to which change. This repository is public, so contact data of leads and pictures of colleagues are left out there; Travis has the
complete copy. The pictures of the screens are not here, and HAP's own program files are not ours to pass on.
