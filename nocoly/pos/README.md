# Point of Sale: Travis's work files

The files from building the Point of Sale of EMS, September to November 2026: plans, user guides, the till's script and the
source of the *Point of Sale* view plug-in. They are kept as they were written. What the app holds today is in
[`../LIVE-STATE.md`](../LIVE-STATE.md), and the faults found since then in
[`../USER-FLOW-TEST-2026-12.md`](../USER-FLOW-TEST-2026-12.md).

| You want | Open |
|---|---|
| To use the till, from opening a shop to the closing entry | `POS_END_TO_END_GUIDE.md`, then the user guide of each part: `POS_ORDER_1_USER_GUIDE.md`, `POS_ORDER_3_…` to `POS_ORDER_6_…` |
| To know what was planned and what was built | `PLAN.md`, `Plan.html`; per part `pos_order_1_…` to `pos_order_6_implementation_plan.md` and `POS_ORDER_2_WALKTHROUGH.md`, `…3…`, `…5…`, `…6…` |
| The repairs of 28 October | `POS_REPAIR_SUMMARY_2026-10-28.md` |
| The running notes of the build | `CONTEXT.md` |
| The till's script (field *Terminal Cashier Screen* of *POS System*) | `POS_Terminal_Live.jsx`; the first drafts are `POS_Terminal_Component.tsx` and `pos_terminal_standalone.html`. The script in the app has changed since |
| The view plug-in *Point of Sale* | `mdye_view_6aebdcdffe0c0b51fb913b7f/`, the source of version 1.0.1, which was live on 25 December 2026 |
| To install an Odoo 19 to compare with | `odoo_install_enterprise_19.sh`, made from `yenthe-odoo-install-19.original.sh` (by Yenthe Van Ginneken) |

**To build the plug-in:** `npm ci`, then `npx mdye-cli build` in its folder. A new version is released to the whole
organisation, not only to EMS.

**Not here:** the app backups of 21 to 23 September. They hold the whole app with its records, and this repository is public.
