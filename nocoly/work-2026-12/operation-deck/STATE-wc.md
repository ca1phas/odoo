# Modules of wc (25 Dec 2026, 15:25 app time): project, employees, timeoff, recruitment, contacts
**All five are written.** Every action, view and first form was opened on the live app by check.mjs without a fault. Browser gb is closed, no server runs. Records made: none; nothing changed in EMS.

**To merge** (folder S/deck/wc/src/modules): project.js, employees.js, timeoff.js, recruitment.js, contacts.js, shared/people.js, dash/{orgChart,timeOffDashboard,jobCards}.js, and their lines in index.js and dash/index.js. Then resolve.mjs: it says when `maintenance.equipment` or `fleet.vehicles` is called otherwise there.

| Module | Screens | Compared with the live records |
|---|---|---|
| project | 81 | Projects 66, All Tasks 182, Timesheets 171, My Timesheets 13, Milestones 48, Margins 66 = the app's views; revenue 22,150.00, costs 20,351.25, margin 1,798.75, 919.75 hours; 10 card numbers, stat buttons of 2 projects |
| employees | 33 | Employees 56, Directory 56, Departments 26, Ending Soon 1 = views; 9 card numbers |
| timeoff | 50 | My Time Off 79, All 180, Allocations 62, Balances 45, Away 100 = views; approved days 91.81; one employee's dashboard = the balances of that person |
| recruitment | 29 | Applications 28, Talents 9, Jobs 12, Pools 5 = views; all 17 job numbers above zero, 8 pool numbers |
| contacts | 10 | Contacts 247, States 2131, Bank Accounts 5 = views; stat buttons of 4 contacts |

**Changed after that check, built, not run through check.mjs again:** project: All Tasks board (only stages in use), column widths, label "Hours Spent". employees: top of the form, widths in Contracts, frames of the org chart (seen in pictures at 390 and 1024 px). timeoff: the two hour lists behind the dashboard (`hoursGiven`, `hoursTaken`), width of the months.
**In the source, not built, not seen:** two styles for narrow screens (orgChart.js, jobCards.js); they parse. dist/bundle.js is of 15:18.
**Never opened or tried:** org chart › Managers, dashboard › Month, New by a click or pull on a day, dragging a stage, stat buttons of the full employee form against their lists, a restricted role.
**Open:** ENGINE-WISHES.md, above all PRIVACY (employees) and the FAULT in shared/contacts.js.
Helpers in S/deck/tmp-wc: ws.py, vf.py (worksheets, view filters), build.sh, check.sh <module>, run.sh + h.js (counts, cards, stat buttons), four.py, shots/.
