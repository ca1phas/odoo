# Till functions changed after the plug-in copy (for ../plugin_work)
The new text of every function: the live field POS System > Terminal Cashier Screen (custom_js); the exact replacements: work-pos/r1/edit8.py.

## POS-B8, 25 December 15:05, field version 44: barcodes of packs
- `W`: new `packs` (Packaging Barcodes), `units` (Units & Packagings). `F`: new `pbCode`, `pbUnit`, `pbProduct`, `unSize`, `pUnit`.
- `load`: reads both worksheets (a person without the right to read them sees it in the amber line, `PACKS`), builds `packs = {barcode: {productId, qty}}` and hands it to `setShop`; `nothing()`: `packs: {}`.
- Scanner (`useEffect` with `onKey`): when no product has the code, `sh.packs[code]` is tried; the pack's number of pieces goes on the order; toast "Scanned 6 x …".
- `tapProduct(p, n = 1)`, `addLine(p, lots, n = 1)`, `openLots(p, lineKey, n = 1)` (keeps `qty` in the window), `chooseLot` (passes `m.qty`).

## POS-B9, 25 December 15:12, field version 46: orders by time (exact replacements: work-pos/r1/edit9.py)
- New fields: POS Presets > Days of Week, Work from, Work to; POS Orders > Preset Time. `F`: prTimed, prSlots, prEvery, prDays, prFrom, prTo, oTime; `K.days` (Monday to Sunday).
- New plain functions `minutes`, `timesOf`; new in the component: state `time`, `timesTaken`, `openTimes`, `sayTime`, the window `modal.type === 'times'`, the button with the clock in `header`.
- Changed: `load` (presets), `choosePreset`, `emptyOrder`, `aside`, `resumeOrder`, the kept cart (two useEffects), `searchOrders`, `goPay`, `validate` (checks the time again, writes Preset Time), `receiptFor`, the receipt, the windows Orders and Parked orders.

## POS-B11 and POS-B10, 25 December 16:46, field version 47: goods back without a receipt, exchanges, Return Mode
Exact replacements: work-pos/r2/edit10.py (from version 46 to version 47); the whole new text: work-pos/r2/new10.jsx.
- New in the component: `takesBack` (the preset has Return Mode, no refund on the screen), `below(l)` (a line below zero, -0 too), `turned(l)` (turns a line round and empties its serial numbers), `payOut` (a refund, or a total below zero: the shop pays).
- Changed: `tapProduct`, `addLine` (goods out and goods back stay two lines), `putCombo`, `openLots` (for goods that come back: serial numbers that are not in the shop, any lot; keeps `back` in the window), `chooseLot`, `pressPad` (key `sign`), `applyLine`, `choosePreset`, `signsOk`, `signsWhy`, `payProblem`, `pressPayPad`, `validate` (setResult and the text of an undone order), the lots window, the payment screen, the order panel (keypad with +/- except on a refund, total, button Refund), `slipView` (the sign of a quantity; no e-invoice request on a total below zero).
- Nothing new is read or written by the till. The server side (workflows POS: Apply Payment, POS: Deliver Stock and three more) serves the plug-in as well.

## POS-B10, 25 December 18:10, field version 48
The scanner effect also depends on `presetId`. register/ has it already.
