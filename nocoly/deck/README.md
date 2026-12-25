# Operation Deck: the source

One view plug-in draws the sixteen Odoo-like pages in EMS › Dashboards › *Operation Deck* (CRM, Sales, Point of Sale, Purchase,
Inventory, Manufacturing, Repairs, Maintenance, Fleet, Invoicing, Expenses, Employees, Time Off, Recruitment, Project, Contacts). Each
page is a view of the worksheet *Operation Deck*; the view's name says which module it opens. The pages read EMS and press its own
buttons. They hold no data and no rule of their own, and show each person only what the person's role may see.

| Folder or file | What it is |
|---|---|
| `ENGINE.md` | how to describe a module: menus, lists, boards, forms, dashboards, filters |
| `src/modules/` | one file per module, written with the names of worksheets, fields and options; `dash/` the dashboards, `register/` the till |
| `src/ui/`, `src/engine/`, `src/hap/` | what draws the screens, what a menu leads to, how EMS is read |
| `src/gen/map.js` | the names turned into ids, made by `tools/resolve.mjs`; do not change it by hand |
| `tools/snap.py` | reads the worksheets of EMS into `snap/` (only reads) |
| `tools/check.mjs` | opens every screen of every module on the live app and lists faults (only looks) |
| `tools/show.py` | says which version each page shows, and changes it |

## Changing something

```bash
npm install
python3 tools/snap.py && node tools/resolve.mjs      # stops at a name that is no longer in EMS
npx mdye-cli build
node tools/check.mjs --module inventory              # every module you touched; without --module all of them, 828 screens on 25 Dec 2026
npx mdye-cli push -l en-US -m "What changed"         # a new version; nobody sees it yet
python3 tools/show.py                                # note the version shown now: it is the way back
python3 tools/show.py <new version>                  # all sixteen pages show it from now on
```

- **A worksheet or field renamed in EMS** keeps working, because the pages use ids. The next `resolve` stops at the old name: write the
  new one in `src/modules/`. On 25 December *Transfer* became *Transfers* and *POS System* became *POS Terminals*.
- **A page for a new module:** `ENGINE.md` › *Adding a module*, then a new view of the worksheet with the module's name.
- **Check an Import File** (Configuration › Import in Contacts, CRM, Sales, Purchase, Inventory and Employees; `src/modules/dash/importCheck.js`,
  `src/hap/sheet.js`) reads an Excel or CSV file in the browser and names the rows that are already there, twice in the file, nearly the same or without a
  name, before anybody imports it. HAP's own report only counts them. Nothing is saved.
- **Dates** are DD/MM/YYYY and hh:mm:ss AM/PM everywhere (`src/hap/format.js`; rule in `../DATE-FORMATS-2026-12.md`).
- **Roles:** HAP answers a role differently from an administrator (`../worksheets/44-role-plan.md` › *Things to know*). Look at a changed
  page with *Select Role* too, for example as Employee; while a role is chosen nothing else may work with the same account.
- `mdye push` needs the plug-in's owner (Travis) or somebody who was given the plug-in.
