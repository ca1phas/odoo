# wb: Manufacturing, Maintenance, Repairs, Fleet (25 December 2026, 16:36 app time)
**All four are finished.** Names resolved (16 modules, 267 actions), built and checked with the plugin's current engine in a scratch copy, `tmp-wb/next` (its bundle: `tmp-wb/next/dist/bundle.js`). wb's own older resolve.mjs stops at one thing only, the row buttons `{ name, if }` of Work Orders. Nothing pushed. Browser gc is closed.

## To merge into plugin
- `wb/src/modules/{manufacturing,maintenance,repairs,fleet}.js` and `wb/src/modules/dash/manufacturing.js` (dash/parts.js there is the plugin's own file, unchanged).
- `src/modules/index.js`: import the four. `src/modules/dash/index.js`: `manufacturingOverview`. Then resolve.mjs. No engine file was changed.

## What was checked
| Module | Screens, no fault | Numbers compared |
|---|---|---|
| manufacturing | 47 with forms | 6 tiles and all counts on the cards = their lists, also *Late* and with the page's clock two days on; 180 orders, 103 work orders, 36 bills, 2,798.15 minutes, 340 produced = the records; 12 stat buttons |
| maintenance | 28 with forms | 9 of 9 numbers on the team cards = their lists; 60 requests, 15 to do, 57 not cancelled, 8 equipment = the records |
| repairs | 17 with forms | 37 orders = the records; parts, sale order |
| fleet | 35, and the forms of Services and Models by hand | 11 vehicles, 25 contracts (13 running), services RM 1,979.00, costs RM 18,430.00 (2026: RM 15,940.00) = the records; 7 stat buttons |

35 values on six forms equal `api.get`. Slowest screen 3.1 s. Phone 390 px: four pages looked at.
After the last small edit (odometer and cost share no longer as RM, manufacturers as a list) only fleet services, odometers, manufacturers and the bills were opened again.

## My record
`TEST UAT DECK drill check`, Maintenance Requests 654700f3-da10-45d2-8b2b-e8c742ff6474: dragged to another stage and back, moved by the status bar, stars, then cancelled with the app's own button. All saved; no failed or stopped run.

## Doubtful, or missing
- Work Orders have no planned date in EMS, so *Late* exists on the overview only (by the start of the manufacturing order), not as a filter of the list.
- By-products stand under *Finished Products* together with the product.
- Sums in a list foot cover the 80 rows of the page (engine).
- No vehicle has a photo: the picture was not seen, only its empty place.
- Pressed for real: only *Cancel* on my request. Confirm, Produce, Start, Pause, Done, Confirm Repair, Renew and the others were seen, not pressed. *Email the Drivers* opens the app's own window.
- A service's stage can be dragged and changed by the status bar; tried on maintenance requests only.
- Not in EMS, so not in the menus: settings, planning, properties. *Production Analysis*, *Drivers History*, *Work Center Tags* and *Productivity Losses* are in the menus though Odoo's community source has no entry for them.
- Not tested with a restricted role.
- Seven wishes and faults in ENGINE-WISHES.md, above all the board that ends after one screen.

Helpers: `tmp-wb/` (`build.sh`, `check.sh <module>`, `run.sh` with h.js and forms.js, `rows.py` reads all records without a browser, `sheet.sh`, `shots/`).
