# Demo script

The run sheet for the Stage 3 presentation: about 25 minutes of demo, then questions. It lists which screens, in which order, with which records. All records are fictional demo data, built on 29 Nov 2026 and completed with invoices and payments on 30 Nov 2026 (`STATUS.md`).

The Chinese narration for each step and the Chinese slides are kept outside this repository, because files here are in English only; ask the Builder for the links. The screens stay in English until step 8, which switches to the Chinese language pack.

## Three browsers

| Browser | Signed in as | Used in steps |
|---|---|---|
| Admin | an internal admin account | 1–8 |
| Supplier | the supplier portal user of Warnacoat Paints Sdn Bhd | 2, 7 |
| Customer | the customer portal user of Kontrabina Builders Sdn Bhd | 7, 8 |

Step 5 also uses a terminal on the Admin computer, which runs the mock store script [`tools/store_api_order.py`](tools/store_api_order.py).

## Before the demo

- [ ] All three browsers signed in; both portals open and reloaded after the last change to the app (an open page can keep old form settings).
- [ ] Quotation S00209 (Reno Seri Interior, RM 1,699.50) is still a Quotation.
- [ ] Delivery WH/OUT/00317 (order S00208) is Ready, and S00208 has no invoice yet (its Invoices tab is empty).
- [ ] Invoices of the demo data: INV/2026/00017 (S00207, Kontrabina, RM 5,375.70) is Partially Paid with RM 3,375.70 due on 29 Dec; INV/2026/00018 (S00210, Fasilmaju, RM 601.70) is Not Paid and overdue; INV/2026/00019 (S00212, the online order) is Paid.
- [ ] Online order SHOP-10002 has no Status yet (it is the fallback for step 5); SHOP-10001 is Processed and SHOP-10003 is Failed.
- [ ] The store script runs on the Admin computer: Python 3.8 or later; the app's authorization key in `~/.wmspoc/store-api.env` (two lines, `WMSPOC_APPKEY=…` and `WMSPOC_SIGN=…`; ask the Builder, and never put it in this repository); a terminal open in `nocoly/wms-poc/tools`, with a large font. Check it with `python store_api_order.py --test`: it ends with "Processed after … s". Then press Cancel on that test sales order, and tick Test Record on the sales order and its delivery (the online order and its TEST customer are marked already).
- [ ] Receipt WH/IN/00315 is Ready and carries the supplier's confirmation: 48 and 24 in Supplier Confirmed Qty on its lines, and the text in Supplier Confirmation.
- [ ] Currency Rates holds a recent rate (the flow runs daily at 12:30; BNM publishes none at weekends).
- [ ] One Delivery Slip printed from the customer portal as a test.
- [ ] All three users set to English.
- [ ] The organisation still has workflow runs left this month (organisation admin → workflow usage, or ask the platform team). Every automatic step in the demo needs them; the base quota ran out once, on 29 Nov.
- [ ] For the optional IoT step: device `TS-WH-PAINT-01` shows Online (add a normal reading such as 26 if it shows Alert).
- [ ] Rehearsals use separate records: confirmed orders, validated transfers, posted invoices and payments cannot be undone.

## Run order

| Step | Time | Browser | Screens and records | Done live |
|---|---|---|---|---|
| 0 Opening | 1 min | Admin | Management Dashboard | — |
| 1 Dashboard | 2 min | Admin | Management Dashboard: sales and cash, warehouse to-dos, trends | — |
| 2 Receiving and lots | 4 min | Admin, Supplier | WH/IN/00311 with lots WC-INT-2611 and WC-EXT-2611; lot record; WH/IN/00315 with the supplier's confirmed quantity on each line (Operations tab) and its confirmation text (Additional Info), in the portal and in the app | — |
| 3 Sales, delivery, return | 6 min | Admin | Confirm S00209; validate WH/OUT/00317 (S00208); S00207 with its lot on WH/OUT/00316, picked by the system; return S00211 → WH/OUT/00319 → WH/IN/00320; optional Kuching order S00210 | Confirm, Validate |
| 4 Invoice and payment | 3 min | Admin | S00208, delivered in step 3: Create Invoice, then its Invoices tab → open the draft (lines and taxes come from the order) → Confirm (it gets its number and a due date 30 days on, from the customer's payment terms) → Pay (full amount, Manual Payment (Bank)). Then the Management Dashboard: Cash received this month goes up by RM 4,070.00. Also show INV/2026/00017 (a RM 2,000 deposit, the rest due 29 Dec) and INV/2026/00018 (overdue: it is what Receivables overdue shows) | Create Invoice, Confirm, Pay |
| 5 Online store | 4 min | Admin, terminal | In the terminal, `python store_api_order.py` plays the store: through HAP API V3 it creates a new online order (SHOP- with the date and time; customer Daniel Lim; two lines), sets it to Ready and prints "Processed" with the new sales order. Then in the app: the online order (Created by: API) and its lines' Result; the sales order, confirmed, with Salesperson API (nobody typed the order) and Daniel Lim as the customer (created by the flow the first time); validate its delivery; Fulfilment Status, Tracking Number; Store Listings stock. If the script fails, set SHOP-10002 to Ready by hand instead. Optional: SHOP-10001 (done) and SHOP-10003 (Failed: its only SKU is delisted, so the Message says why and its empty sales order S00233 was cancelled; this is the integration log) | Script, Validate |
| 6 Currency | 2 min | Admin | Currencies, Currency Rates; set Order Currency to SGD on S00209, confirmed in step 3, and Save (S00209 has no Tax Mode, so while it is still a quotation Save is refused) | Currency |
| 7 Portal | 3 min | Customer, Supplier, Admin | Customer: S00207, S00208 and their deliveries; print a Delivery Slip. Optional: Return Requests → add one against WH/OUT/00316 (Reason Damaged, a line in Details; the Delivery list offers only this customer's deliveries that are Done); it shows as Submitted, and in the admin browser under Return Requests → To Review with the order and customer filled in. Supplier: its receipts only | Print, optional return request |
| 8 Chinese | 1 min | Customer (or Admin) | Globe icon → 简体中文, then back to English | Language |
| 9 IoT (optional) | 2 min | Admin | Inventory → IoT → IoT Devices, then IoT Readings. Add a reading as the IoT platform would: Device ID `TS-WH-PAINT-01`, Value 38 → after about 10 s it shows Alert and the device turns to Alert. Then Device ID `GATE-WH-DOCK-01`, Tag `WH/IN/00315` → the receipt shows Arrived at Dock. Say that a real platform posts these by API | Add two readings |
| Close | 1 min | Admin | Management Dashboard; next steps | — |

**About the finance tiles:** Cash received this month counts the invoices paid in the current month, so in December it starts at RM 0 and shows the payment taken live in step 4. Receivables overdue shows INV/2026/00018 (RM 601.70) and, from 30 Dec, whatever is still open on INV/2026/00017. The tiles leave out EMS's old sample invoices and every record marked Test Record.

## Do not do live

- Validate a receipt: one with four lines took over two minutes in testing.
- Press Generate a Payment Link or the MyInvois buttons (Send To MyInvois, Submit, Update MyInvois Status): their flows are off in the POC app, so they would appear to do nothing. Generate a Payment Link and Send To MyInvois sit right next to Pay on the invoice.
- Press Create Invoice before the order's delivery is Done: goods are invoiced as delivered, so it would answer "Nothing to invoice".
- Open records named TEST, or show the portal users' sign-in details.
- Press More → Create Return on a demo delivery to answer a return request: it makes a real return receipt on the demo data. Say instead that the warehouse creates the return from the delivery (More → Create Return; the Returns button only lists returns) and the request then shows Return created with the link (rehearsed on 2 Dec, `STATUS.md`). After the demo, reject a request made live, or ask the Builder to tidy it.

## Timings from the dry run

Measured on 29 Nov 2026 on rehearsal records S00220, S00221 and SHOP-DRY-01, on 30 Nov 2026 for invoices and payments on S00226 and S00230, and on 1 Dec 2026 for the store script on SHOP-APITEST-01 and SHOP-APITEST-02 (all marked Test Record, so they stay out of the views).

| Action | Wait before refreshing |
|---|---|
| Confirm a quotation | the delivery appears after about 15 s and is Ready a few seconds later |
| Confirm an order with a lot-tracked paint | the delivery is Ready after about 15 s; the lot is picked by the system |
| Validate a delivery | Done after about 15 s; the order's Delivery Status follows a few seconds later |
| Create Invoice on a delivered order | "Operation completed" at once; the draft shows in the order's Invoices tab after about 12 s, with its lines and total |
| Confirm an invoice | Posted, with its number and due date, in under 5 s |
| Pay an invoice | the payment shows in the invoice's Payments tab in under 10 s; reopen the invoice to see Paid |
| Set an order's currency | the rate and the converted total show after a few seconds |
| Validate a receipt or a return | over 2 minutes: do not do it live |
| Set an online order to Ready | Processed after about 10 s, with its sales order confirmed and the delivery Ready; or Failed after about 10 s when none of its SKUs matches a product |
| Send an online order with the store script | the script waits for it and prints "Processed after 6 s", about 8 s in all; the sales order is confirmed and the delivery Ready |
| Add an IoT reading | Result, Alert and the device's status after about 10 s (about 14 s at the rehearsal on 2 Dec); a dock gate reading sets the receipt's Arrived at Dock after about 5 s |
| Send a return request | Submitted, with its sales order and customer, about 10 s after saving (from the customer portal: 6 s on 30 Nov, 5 s on 2 Dec) |
| Create Return on a delivery (rehearsals only) | no dialog; the return receipt is under the delivery's Returns after about 10 s, and the request shows Return created |
| Validate an online order's delivery | Done after about 10 s; Shipped and the tracking number reach the online order a few seconds later |

For a new rehearsal, create fresh records and tick Test Record on them; confirmed orders, validated transfers, posted invoices and payments cannot be undone.

## If something goes wrong

| What happens | What to do |
|---|---|
| A button seems to do nothing | Flows run in the background for 10–60 s; keep talking, then refresh. |
| SHOP-10002 stays Ready | Save the Status once more; otherwise show SHOP-10001, already done. |
| The store script stops with an error (no connection, HTTP 401 or an error code) | Set SHOP-10002 to Ready by hand and say what the script would have sent; the Builder checks the key afterwards. |
| Saving the currency answers "Please fill in Tax Mode" | S00209 is still a quotation: confirm it first (step 3), then set the currency again. |
| The store script prints "Not handled after 90 s" | Open its order in Online Orders and refresh. If it is still Ready, save the Status once more, as for SHOP-10002. |
| The order's Delivery Status stays Not Delivered after its delivery is Done | A safety-net flow corrects it about 30 s after the delivery is Done; refresh. Meanwhile open the Order Lines tab: the Delivered column shows the full quantity. This happened once in the dry run (`STATUS.md`). |
| A delivery stays Waiting | Show WH/OUT/00316, already done; the Builder checks afterwards (stock or lot missing at that location). |
| S00208's Invoices tab stays empty after Create Invoice | Wait 15 s and refresh the order. If still empty, the delivery is not Done yet: show INV/2026/00017 (S00207) instead and come back to S00208 later. |
| The invoice still shows Pay after paying | The buttons follow the record after a refresh; the Payments tab already shows the payment. |
| A portal session has expired | Show the same records from the admin browser and say what the portal hides. |
| The network drops | Play a screen recording made at the rehearsal. |
