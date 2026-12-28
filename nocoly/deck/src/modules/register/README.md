# register/: the selling screen of Point of Sale

It sells as the shop's real till does: the script in the field *Terminal Cashier Screen* of POS Terminals (called POS System until 25 December 2026), version 51 of 26 December 2026. `import Register from './register'` brings its styles along.

| Prop | What it is |
|---|---|
| `terminal` | the full record of the terminal (POS Terminals): the row of GetRowDetail plus `rowid`. Give it `key={terminal.rowid}` |
| `visible` | false while another page stands in front: it takes no scans then. Back to true, it reads the session again |
| `readOnly` | nothing can be changed |
| `order` | an order handed over: `{kind, id, name}`, else null. `refund`: a paid sale to refund. `pay`: an order left unpaid, whether the customer pays or the shop pays out |
| `onTaken()` | the register has taken `order`: set it back to null |
| `onBack()` | ← Terminals; without it there is no such button |
| `go(place)` | `'sessions'`: no session is open, its cash is not counted yet, or it is being closed. `'orders'`: back from an unpaid order |

- It fills the height of its parent (at least 560 px). Keep it mounted and hidden (`display: none`) when another page opens: the order stays.
- It only sells. Sessions are opened, counted and closed elsewhere. `order` must be of this terminal's shop and, to be paid, of its open session.
- It needs react 18 only. The server is called through `window.api.call`; the cashier comes from the page around (`md.global.Account`).
- Its look is the brand's (`../../../README.md`), no longer the real till's: when you copy a change from there, keep the classes and icons of this one.
- Styles: `till.css`, every rule under `.pos-till`, sizes in px, the font is the page's own. After changing a class run `node css.mjs` (needs `npm i --no-save tailwindcss@3.4.17`).
- Printing while the receipt is on the screen prints the receipt only, on any page.
- The receipt is the real till's too (`receiptFor`, `slipView`); it is read back from the saved order. Not here: sending it by email, making the invoice, correcting a customer.
- When the real till changes: change it there first, then copy the function to the same place here (index.js down to "UI", the receipt, and till/).

Reads: POS Terminals, POS Configs, Sessions, POS Payment Methods, POS Presets, POS Categories, Products, Product Variants, Template Attribute Values, Product Categories, Product Combos, Combo Items, Pricelists, Price Rules, Taxes, Rounding Methods, Companies, Contacts, Operation Types, Locations, Stock, Lots & Serial Numbers, Packaging Barcodes, Units & Packagings, POS Orders, POS Order Lines, POS Payments, Pack Operation Lots.
Writes: POS Orders, POS Order Lines, POS Payments, Pack Operation Lots; on POS Terminals the terminal's status, cart, parked orders and counters.
