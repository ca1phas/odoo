# POS Repair Summary: 28 October 2026

The POS session cycle now runs on its own:

**Open Session → Confirm Opening → paid sale creates a Draft delivery → Close & Reconcile**

All work below is in the live Nocoly CRM app (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`). Record IDs and test details are in [CONTEXT.md](CONTEXT.md).

## 1. Checked where the project stood

- Phase 5 (POS) had all six build orders and the cashier terminal in place, and the live app matched the project notes.
- Several items that looked unfinished turned out to be broken workflows rather than cosmetic issues.

## 2. Fixed the refund order

- Refund order **POS/2026/10/00005** had no lines or payments, so all its totals were 0.00.
- Added a refund line (−1 myPhone 16) and a −4,000 refund payment. It now shows **−4,000.00**, and session POS/2026/00001's sales total dropped from 14,450 to 10,450.

## 3. Found the root cause: one bug in many workflows

Most POS workflows saved dropdown values in a broken format, so they set statuses to **blank**. Testing on this app found the formats that work:

- **Dropdown values:** use the plain option key.
- **Links to records:** use the record's ID. The "record from step X" setting doesn't work in this app.

## 4. Repaired every published POS workflow

| Workflow | What was wrong | Now |
|---|---|---|
| Close & Reconcile | Blanked the session status and never posted orders | Works, and also clears the config's current-session fields |
| WF_POS_Payment_ApplyToOrder | Blanked the order status, so orders never became Paid | Works |
| WF_POS_Order_AutoPaid | Same broken status | Fixed (not tested live) |
| Open Session | Broken status, and wired wrong: it could fail to open a session or create a duplicate | Rebuilt |
| Confirm Opening | Blanked the session status | Works |
| WF_POS_Order_DeliverInventory | Created fake "Done" transfers with no stock moves and broken links | Rebuilt (see section 5) |
| Old Deliver & Post Inventory button | Same fake-transfer problem | Now only shows a notice explaining deliveries are automatic |

## 5. Rebuilt the POS-to-Inventory link (Draft transfer with stock moves)

- **Finding:** no POS sale had ever reduced stock. The "proof" delivery, WH/IN/00150, had been fixed by hand and has no stock moves.
- **New Inventory location:** added **Partners/Customers** (the delivery destination), with approval.
- **How it works now:** when an order is Paid, the workflow creates a **Draft** delivery from WH/Stock to Partners/Customers, with one stock move per product line. The order is set to **"To Deliver"**. Stock only moves when the Inventory team presses **Validate**.
- **Skipped on purpose:** refunds, services and combo products, and orders that already have a delivery.

## 6. Cleaned up the side effects

- **Duplicate transfers:** cancelled WH/IN/00153–00155, created by accident during the first close run. None of them moved stock.
- **Order links:** restored the correct transfer links on orders 00003–00005.
- **Session POS/2026/00001:** closed properly, with difference 0.00.

## 7. Tested everything live with marked SAMPLE data

- **Sale flow:** a payment marked the order Paid, which created a Draft delivery with its stock move, and the order showed "To Deliver".
- **Session flow:**
  - Open Session created a session, and pressing it again reused that session instead of duplicating it.
  - Confirm Opening moved the session to In Progress.
  - Close & Reconcile closed it and reset the config.
- **Tidy-up:** every SAMPLE delivery was cancelled so a test sale can never post real stock, and every SAMPLE session was closed.

## Still open

- The Inventory team hasn't yet validated a real POS delivery. Serial-tracked products like myPhone 16 will need serial numbers entered at that point.
- Refunds don't create a return delivery.
- Closing a session that isn't the config's current one hasn't been tested.
- The "TEST QR Proof" worksheet is still in the app.

## Done later on 28 October

- **Delivered / Failed hand-back:** when Inventory sets a POS delivery to Done, the order becomes **Delivered**; if the delivery is cancelled, the order becomes **Failed** with a note. Both tested.
- **Mixed order tested:** goods, a service and a combo on one order gave one Draft delivery with exactly the right 4 stock moves.
- **Leftovers cleaned up:** WH/IN/00152 cancelled; the unused sub-workflow deleted; the old "Deliver & Post Inventory" button removed from the POS Fulfillment & Delivery view (disabled, so it can be restored); Plan.html updated to show POS as built; the empty `bundle.js` deleted. Order POS/2026/10/00006, whose only delivery was the broken WH/IN/00152, now shows **Failed** instead of Delivered.
