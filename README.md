# EMS: the settings as they were before each change of 25 December 2026

This branch holds only this backup. It shares nothing with `19.0` and is never merged into it.

Before Claude changed something in EMS on 25 December, it kept a copy of that workflow, worksheet, rule, view, button, page, chart or role: 1,679
copies, from 07:27 to 21:31 app time (UTC+8).

| Archive | Copies | One file is |
|---|---:|---|
| `workflows.tar.xz` | 670 | a workflow with all its steps |
| `fields.tar.xz` | 493 | all fields of a worksheet |
| `rules-views-buttons-pages.tar.xz` | 186 | the rules of a worksheet, a view, the buttons, a page, the switches |
| `charts.tar.xz` | 237 | a chart |
| `roles.tar.xz` | 93 | a role, or all roles at one moment |

Added on 26 December: **`buttons-2026-12-25.json`**, all 342 custom buttons and the order kept by 314 views, from before colours, icons, order and
menus were set (`nocoly/worksheets/45-buttons.md` on `19.0`).

Also added on 26 December: **`night-of-25-december.tar.xz`**, 97 copies from 22:43 to 01:32, from before the last 14 jobs of the user-flow test were finished and the
quantity of a lot was put right (`nocoly/USER-FLOW-TEST-2026-12.md` › *The last 14 jobs* on `19.0`). They stand at the end of `INDEX.tsv`.

**`deleted-buttons-2026-12-26.json`**: the five buttons deleted on 26 December at 02:07 with the workflows of three of them, and the two that were kept and renamed, as they were
before. Quicker: the deleted ones lie in the trash of their worksheet (Set Worksheet › Custom Action); after *Restore* publish the workflow again.

**`INDEX.tsv` says which file belongs to which change**: time of the copy, archive, name of the object, finding, what was changed right after,
file. It opens in Excel. A file is called `<id>.<kind>.<day><hour><minute><second>.json`.

## Taking something back

- **A workflow:** quicker without these files. HAP keeps every version; `nocoly/artifacts/ems-user-flow-test/repairs.json` on `19.0` names the version
  before each change.
- **A field, rule, view, button or chart:** unpack the archive (`tar xf fields.tar.xz`; Windows 11 opens it in Explorer), find the object in the
  file and put back only the settings of that one object. Do not save a whole file back: colleagues have changed other fields of the same
  worksheet since.
- **A role:** `nocoly/build/roles-2026-12-25.json` on `19.0` lists every setting before and after; the full copies are here.

## What was taken out

This repository is public, and so is every branch of it. Not here: a copy of 105 leads with phone numbers and email addresses, the print texts of
199 invoices, and the pictures of colleagues. Travis has the complete copy as a file.
