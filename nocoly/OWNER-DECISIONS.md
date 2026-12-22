# The App Owner's decisions every builder keeps

For anyone, person or agent, who builds in EMS. These differ from Odoo **on purpose**. On 19–21 December three of them were
changed by sessions that could not know them; the owner had them put back on 22 December 2026. If a test shows one of these as a
fault, it is not one: ask the App Owner (Casimir) before you change it.

**Before you change a field, read its note.** In the form editor: the field › *Developer* › *Remarks*. Users never see it. Your tools
return it with the field: `remark` in the MCP's `get_worksheet_structure` and in hap-cli's controls.

| Where | The decision | Do not |
|---|---|---|
| Order Lines › **Goods line**, Orders › **Delivery Status** | **Services count.** An order with a service stays *Not Delivered* or *Partially Delivered* until the service is marked as done (28 Sep 2026) | narrow *Goods line* to goods. What only concerns goods, deliveries and stock, reads *Stock line* |
| Order Lines › **Description** | **A new line starts with the product's sales description only**, not with the product's name (25 Sep 2026). A line is titled with its product and description, so none reads "Unnamed" | add the product's name to the default |
| Companies › **Hard Lock Date** | **Empty** (10 Dec 2026). It cannot be taken back in the form once set | set it in a test. *Global Lock Date* can be tested with 31 December 2019, and emptied afterwards |
| The four **accounting roles** | Their rights are approved cell by cell | save them whole. When a role is saved, a right of *none* becomes *own records* wherever one of its views still allows it: switch the view off first, then write the right, then read it back |

## Kept true everywhere

- Buttons that do not apply are hidden, not greyed: *Hide unavailable actions* is on in every view with buttons, except on Leads.
- Descriptions are for the app's users: what a field does, in plain words, without Odoo's or a field's technical name.
- Nothing is deleted without the App Owner's word. A mistake is switched off or renamed `ZZ obsolete – …`, and reported.
- A test document in Invoicing goes on a TEST journal, or is a vendor document: a confirmed customer invoice on a real journal can start the
  e-invoice.
- Before you change another person's module, ask its owner, and tell them what you changed.
