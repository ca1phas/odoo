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
| `src/styles/` | the look: `tokens.css` holds every colour and measure, `odoo.css` uses them, `fonts.js` brings in the two fonts |
| `src/ui/symbols.js` | our icon names and what they are called in Material Symbols |
| `src/gen/fonts.js` | Inter and the icons in use, made by `tools/fonts.py`; do not change it by hand |
| `src/gen/map.js` | the names turned into ids, made by `tools/resolve.mjs`; do not change it by hand |
| `tools/snap.py` | reads the worksheets of EMS into `snap/` (only reads) |
| `tools/check.mjs` | opens every screen of every module on the live app and lists faults (only looks) |
| `tools/brand.mjs` | lists every colour, weight, font size, shadow or emoji in the source that the brand guide does not allow |
| `tools/show.py` | says which version each page shows, and changes it |

## Changing something

```bash
npm install
python3 tools/snap.py && node tools/resolve.mjs      # stops at a name that is no longer in EMS
node tools/brand.mjs                                 # must say 0 against the brand guide
npx mdye-cli build
node tools/check.mjs --module inventory              # every module you touched; without --module all of them, 828 screens on 25 Dec 2026
npx mdye-cli push -l en-US -m "What changed"         # a new version; nobody sees it yet
python3 tools/show.py                                # note the version shown now: it is the way back. Make sure its source is in yours: it may stand on a branch that is not merged
python3 tools/show.py <new version>                  # all sixteen pages show it from now on
```

- **A worksheet or field renamed in EMS** keeps working, because the pages use ids. The next `resolve` stops at the old name: write the
  new one in `src/modules/`. On 25 December *Transfer* became *Transfers* and *POS System* became *POS Terminals*.
- **A page for a new module:** `ENGINE.md` › *Adding a module*, then a new view of the worksheet with the module's name.
- **Check an Import File** (Configuration › Import in Contacts, CRM, Sales, Purchase, Inventory and Employees; `src/modules/dash/importCheck.js`,
  `src/hap/sheet.js`) reads an Excel or CSV file in the browser and names the rows that are already there, twice in the file, nearly the same or without a
  name, before anybody imports it. HAP's own report only counts them. Nothing is saved.
- **The look follows the NOCOLY brand guide** (28 December 2026, guide of 25 December, commit `86101b3`; [mingdaocom/mingdao-brand-skill](https://github.com/mingdaocom/mingdao-brand-skill)).
  **Live on all sixteen pages since 28 December 2026, 11:25** (Malaysia time), version `6b31d5e8d6740cf1110e0b56`; the way back is `python3 tools/show.py 6b30b031d6740cf1110e0b40`.
  **Live now, since 28 December 2026, 13:29:** version `6b31e836d6740cf1110e0b5b`, the same look, and after a button is pressed the page goes on looking until something you can see has changed (`src/hap/buttons.js`, `src/ui/Form.js`, `src/ui/Screen.js`; fault E2E-MASTER-B9). The source here is exactly this version; the way back to the look alone is `python3 tools/show.py 6b31d5e8d6740cf1110e0b56`.
  Do not show version `6b31d4dbd6740cf1110e0b55`: it was made from an older source and lacks the till's receipt of 26 December.
  The pages still work like Odoo; only the look is NOCOLY's. Ink blue bar, brand blue for what is pressed, the guide's greys, Inter in 400, 500 and 700,
  Material Symbols, no shadows, gradients or emoji. Use the names in `tokens.css`, never a loose colour.
  - **Red, amber and green mean a state only** (late, waiting, done). The guide has no such colours and asks for them to be agreed: Travis agreed on 28 December 2026.
  - **Colours that come from EMS stay**: the options of a status field and the categories of the till have the colour somebody gave them there.
  - **Charts and calendars** use the blue scale, dark and light in turn. A colour stands for nothing by itself: the legend or the text says what it is.
  - **Different from the guide, on purpose**: it is written for posters and slides. Inside a row, a button or a card the spacing goes in steps of 4 px instead of 8,
    and Chinese text uses the font of the computer unless Noto Sans CJK SC is installed (17 MB, too big for a plug-in). The receipt keeps its own black print.
- **A new icon:** add it to `src/ui/symbols.js`, then `python3 tools/fonts.py <folder of the brand guide>`.
- **Dates** are DD/MM/YYYY and hh:mm:ss AM/PM everywhere (`src/hap/format.js`; rule in `../DATE-FORMATS-2026-12.md`).
- **Roles:** HAP answers a role differently from an administrator (`../worksheets/44-role-plan.md` › *Things to know*). Look at a changed
  page with *Select Role* too, for example as Employee; while a role is chosen nothing else may work with the same account.
- `mdye push` needs the plug-in's owner (Travis) or somebody who was given the plug-in.
