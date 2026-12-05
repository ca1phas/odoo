# Showcase coverage and gaps

Checked on 30 Nov 2026 by Builder (Li Wei), updated the same day after the portal rehearsal and on 1 Dec 2026 after the live API call, against [`REQUIREMENTS.md`](REQUIREMENTS.md), [`STATUS.md`](STATUS.md) and [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md).

What the words below mean:
- **Shown:** in the run sheet, and tested on demo data.
- **Built, not shown:** works in the POC app, but the run sheet does not use it.
- **Before the presentation:** a gap worth closing, or a decision worth taking, before the dry run with the Account Lead.
- **Full system:** present it as scope for the project after the POC, not as part of the POC.

## Summary

Each of the four areas the client asked for has a working demo on demo data, and the warehouse core flow runs end to end. The gaps that matter before the presentation:

1. **E-commerce "via API" is only told, not shown.** In step 5 the online order is set to Ready by hand. *Closed on 1 Dec:* step 5 now sends a new order live through HAP API V3 (see section 1).
2. **Compute.** The client was told that the PoC uses Compute capabilities, but the POC app has none.
3. **IoT is a simulation.** No device or IoT platform is connected.
4. **Finance shows receivables only.** There are no vendor bills (payables) on the demo data. *Closed on 5 Dec:* BILL/2026/00004 (the paint received on WH/IN/00311) is posted and open, and the run sheet shows it in step 6.
5. **Stock reports are missing from the copy:** Inventory at Date, Forecast and the Stock Ledger.
6. **Presentation readiness:**
   - the slides are not reviewed and there is no date;
   - there has been no dry run with the Account Lead;
   - nobody has read the Chinese pack as a native speaker;
   - there is no backup screen recording.

## Core need: a WMS with IoT integration

- **Shown:**
  - receipts with lots and the supplier's confirmed quantities;
  - sales order → delivery (with the lot picked by the system) → return;
  - the Inventory dashboards and the Management Dashboard.
- **Built, not shown:**
  - the Barcode Scanner page (demo products have barcodes);
  - Put In Pack, scrap, stock counts and batch transfers.
- **Before the presentation:**
  - **Stock reports.** Inventory at Date, Forecast and the Stock Ledger were added to EMS after the 17 Nov export, so the copy lacks them. Rebuild them only if management should see stock over time.
  - **IoT.** The demo is simulated:
    - readings are added by hand, as an IoT platform would add them;
    - alerts raise no notification;
    - which devices and platform the client uses is still a question for the Account Lead.

    A real device path exists as a separate Nocoly demo (device → IoT platform → HAP webhook; HAP button → platform API). Decide whether to link it or keep the simulation.
- **Full system:**
  - **Features not built in EMS at all:**
    - multi-step routes (pick, pack, ship) and wave transfers;
    - nested packages and stock valuation;
    - automatic lot dates;
    - label printing and most scanner options;
    - purchasing and manufacturing.
  - **Also missing from the copy:** the daily replenishment run and lot expiry alerts.
  - **Speed and scale:**
    - a receipt into a location with putaway rules takes 50–80 s per line, so receipts are not validated live;
    - a document holds about 100 lines at most;
    - concurrent postings are not coordinated.

    Measure with the client's real volumes.

## 1. E-commerce integration via API

- **Shown:**
  - since 1 Dec, a live API call: a mock store script creates an online order and its lines through HAP API V3 and sets it to Ready; the order is Processed about 6 s later;
  - an online order becomes a confirmed sales order with its delivery;
  - after shipping, Shipped and the tracking number come back, and the store's stock listing goes down;
  - SHOP-10003 shows a failed order with its reason.

  Since 30 Nov, orders with no lines or no customer email are also marked Failed with a reason.
- **Done on 1 Dec** (the gap was "No API call is shown live"): [`tools/store_api_order.py`](tools/store_api_order.py) creates an online order with its lines and sets it to Ready, with the app's authorization key. Step 5 runs it live, and SHOP-10002 set by hand is the fallback ([`STATUS.md`](STATUS.md), **Online order through the API, 1 Dec**).
  - An order written with the app's key is created by "API", so its sales order's Salesperson shows API. *Decided on 1 Dec:* it stays, because it shows that nobody typed the order ([`PLAN.md`](PLAN.md#decisions)).
- **Full system:**
  - The store is a mock inside the POC app. Stock and fulfilment "go back" into the app's own Store Listings and Online Orders, not to a store's API.
  - No real platform or sandbox is connected, and which platform the client uses is unknown.
  - **Not covered:**
    - product master sync;
    - cancellations and refunds from the store;
    - payment status and cash on delivery;
    - a log of outgoing calls.

## 2. Currency exchange with daily rates via API

- **Shown:**
  - Currencies and Currency Rates;
  - Bank Negara Malaysia's middle rate, fetched by API every day at 12:30;
  - SGD on a quotation brings the rate and the total in SGD.

  Since 30 Nov, the rate is cleared when no rate is stored for the order's date.
- **Full system:**
  - Prices stay in MYR; the conversion is a display on the order.
  - Invoices and payments are in MYR only, and no exchange gains or losses are posted.
  - Only BNM's middle rate is offered; there are no rates at weekends, when the last rate is used.
  - Removing an order's currency keeps its old rate.

## 3. External portal for suppliers or clients

- **Shown:**
  - the supplier sees only its own receipts, uploads a delivery note and confirms quantities per line;
  - the customer sees only its own orders and deliveries and prints a delivery slip;
  - optionally, the customer sends a return request.
- **Tried on 30 Nov:** the return request, from the customer portal with a second customer test user. Its Delivery list first offered every transfer, other customers' included; it now offers only the user's own deliveries that are Done ([`STATUS.md`](STATUS.md)).
- **Full system:**
  - **Suppliers:** no purchase orders, and they cannot create advance shipping notices (EMS has no Purchase module).
  - **Customers:** they cannot place orders or pay in the portal (the payment-link flow is off).
  - **Notices:** none to portal users when a receipt or an order changes.
  - **Look:** the portal uses the default domain and branding.

## 4. Finance functions and a management dashboard

- **Shown:**
  - invoices and payments on demo data (paid, part-paid, overdue);
  - live, Create Invoice → Confirm → Pay;
  - the Management Dashboard with sales, receivables, cash and warehouse KPIs.
- **Before the presentation:**
  - **Payables.** No vendor bills exist on the demo data, so the finance step shows receivables only. One or two vendor bills, one of them paid, would show both sides. The finance scope for the demo is still the Account Lead's to set.
  - *Done on 5 Dec:* bill BILL/2026/00004 from Warnacoat Paints for receipt WH/IN/00311 (PO-2611-1002, RM 6,580.00, due 29 Dec), posted with the app's Confirm and left Not Paid, so it can be paid live.
- **Full system:**
  - no general-ledger reports or financial statements (profit and loss, balance sheet);
  - no stock valuation, cost of goods sold or margin;
  - no budgets or finance approvals;
  - MyInvois is off in the copy (pre-production, no credentials), so e-invoicing cannot be shown live.

## Presentation (Stage 3)

- **Ready:**
  - the run sheet;
  - the Chinese narration and 17 Chinese slides (kept outside this repository);
  - the Simplified Chinese language pack;
  - a first dry run by a Builder.
- **Before the presentation:**
  - the Account Lead reviews the slides and sets the date, then a dry run together;
  - a native speaker reads the Chinese pack;
  - the slides and narration sit in one person's account: share them with the POC Lead and the Account Lead;
  - a backup screen recording, which the run sheet relies on if the network drops.

## Compute

The Account Lead's email of 27 Nov told the client that the PoC uses some of Compute's capabilities. The POC app has no Compute app: the Builder decided so on 30 Nov ([`PLAN.md`](PLAN.md#decisions)). The POC Lead and the Account Lead decide which of these to do:
- say that Compute is for the full system;
- add a Compute page for the presentation, for example a view of the warehouse fed by the POC data.

## Suggested order

1. **Decisions (POC Lead, Account Lead):**
   - Compute;
   - real or simulated IoT;
   - finance scope for the demo;
   - the presentation date.
2. **Small builds (Builder):**
   - a live API call for an online order (done 1 Dec);
   - one or two vendor bills (done 5 Dec: BILL/2026/00004);
   - optionally, the stock reports.
3. **Rehearsal:**
   - the return request from the customer portal, with a new test portal user (done 30 Nov);
   - the run sheet's "Before the demo" list;
   - a backup screen recording.
