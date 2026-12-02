# Status

Last updated: 3 Dec 2026, by Builder (Li Wei).

## Now

- **Stage:** Stages 1 and 2 are built and tested on demo data. The three gaps found on 30 Nov are built. The customer's return request was tried in the portal on 30 Nov, which found and fixed a leak in its delivery list (see **Portal rehearsal of the return request, 30 Nov**). On 1 Dec, step 5 got a live API call: a mock store script sends a new online order through HAP API V3 (see **Online order through the API, 1 Dec**). On 2 Dec the Builder ran the whole demo end to end on rehearsal records, the customer's return request and the dock gate included (see **Full rehearsal run, 2 Dec**). Stage 3, the presentation, is drafted: run sheet, Chinese narration, Chinese slides and a first dry run by the Builder on rehearsal records; the dry run with the Account Lead is next ([`PLAN.md`](PLAN.md#stage-3-the-presentation)).
- **Working on it:** Builder (Li Wei), 30 Nov to 3 Dec 2026. This takes over from Builder (Travis), who stopped on 30 Nov 2026 with the three open build items done (see **Next step** for what is left).
- **Hand-over, if you pick this up:**
  - **What is ready for the demo:** demo data, the live demo records listed in [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md#before-the-demo) (checked untouched after the dry run), the supplier and customer portal with one test user each (and a second customer test user for rehearsals, 30 Nov), roles ([`RBAC.md`](RBAC.md)), dashboards without TEST records, the Simplified Chinese pack, invoices and payments on the demo orders (step 4), a failed online order (SHOP-10003), customer return requests (optional in step 7), a simulated IoT demo (optional step 9), and the mock store script for step 5 ([`tools/store_api_order.py`](tools/store_api_order.py)).
  - **Kept outside this repository** (English-only and no-client-name rules; ask the Builder for the links): the Chinese narration script and the Chinese slides. Both are private documents of the Builder's account until shared. A presenter walkthrough (PDF, 40 pages, 3 Dec 2026), one page per action with its result from the full rehearsal run of 2 Dec, is kept outside too, because its screens show the client's name; ask Builder (Li Wei).
  - **The three demo browsers** stay signed in on the Builder's computer: admin, supplier portal user, customer portal user. The portal users' sign-in details are not written anywhere in this repository.
  - **The store script's key** (an authorization key of the POC app) is kept on the Builder's computer, in `~/.wmspoc/store-api.env`, never in this repository. To run step 5 on another computer, put that file there too (ask the Builder), or add a new key in the app's Authorization Management.
- **Next step:**
  - **Gaps against the client's asks** (30 Nov): see [`GAPS.md`](GAPS.md).
    - **Decisions for the POC Lead and the Account Lead:** Compute; real or simulated IoT; the finance scope for the demo; the presentation date.
    - **Small builds:** a live API call for an online order *(done 1 Dec, see **Online order through the API, 1 Dec**)*; one or two vendor bills; optionally, the stock reports.
    - **Then the rehearsal:** the customer's return request is done (30 Nov, see **Portal rehearsal of the return request, 30 Nov**). The Builder's full rehearsal run is done too (2 Dec, see **Full rehearsal run, 2 Dec**). Still to do: the run sheet's "Before the demo" list and a backup screen recording. Currency with an empty Tax Mode, *verified 1 Dec on TEST order S00238*: S00209 has no Tax Mode, which the form requires. On a quotation, Save after changing Order Currency is refused ("Please fill in Tax Mode"); on a sales order a rule locks Tax Mode, the change saves, and the rate flow filled 3.1997 for 1 Dec. So step 6 works after step 3, as the run sheet has it.
  - **Builder, before the dry run** *(Verified 30 Nov, read-only: HAP CLI read-back of invoices, payments, buttons and flow structure; Management Dashboard viewed in the admin browser)*:
    - **Finance on demo data.** *Done on 30 Nov* (see **Finance on demo data, 30 Nov** below). Found: no demo order had an invoice or a payment (all 31 invoices and 16 payments were EMS's imported samples), so the dashboard's finance tiles showed sample figures (Receivables overdue RM 346,734.35, Cash received this month RM 26,723.40) against RM 10,715.54 of demo sales.
    - **Failed online orders.** *Done on 30 Nov* (see **Failed online orders, 30 Nov** below). Found: `E-commerce - online order in` had no Failed branch, so an order whose SKUs were all unknown got a confirmed sales order without lines and was marked Processed.
    - **Return request in the customer portal.** *Built on 30 Nov* (see **Return requests, 30 Nov** below). *Tried in the customer portal on 30 Nov* (see **Portal rehearsal of the return request, 30 Nov** below).
    - **Compute.** *Dropped on 30 Nov:* the POC has no Compute app ([`PLAN.md`](PLAN.md#decisions)). A one-screen sketch of a contractor ordering app was made first and is kept outside this repository; nothing was built in Compute or in the POC app for it.
  - **Stage 3:** the Account Lead reviews the Chinese slides (17 slides, drafted 29 Nov, finance step added 30 Nov: cover, agenda, scope, architecture, one slide per demo step including IoT, roles, POC versus the full system, next steps, questions; speaker notes carry the narration) and fills in the presentation date. Then a dry run with the Account Lead, and fix what it finds. The Builder's own dry run passed (see **Dry run by the Builder** below).
  - **Chinese pack:** reviewed and completed on 29 Nov (see **Language pack review** below). The wording still needs a read by a native Chinese speaker, ideally the Account Lead before the dry run.
  - **IoT:** a simulated IoT demo is built and tested (see **IoT demo** below) and added to the run sheet as an optional step. Which devices and which IoT platform the client uses is still a question for the Account Lead ([`PLAN.md`](PLAN.md#iot)).
  - **EMS App Owner:** the findings below are fixed or worked around only in the POC copy.
  - **Decisions taken on 29 Nov by the Builder, who is covering all roles for now:** Point of Sale stays; TEST records stay and are kept out of the demo views; the store platform is a mock built in the POC app, with no sandbox; English is the base language and Simplified Chinese is a language pack; IoT goes last.
- **Waiting on the Account Lead:** the questions in [`REQUIREMENTS.md`](REQUIREMENTS.md#questions-for-the-account-lead).

## Environment

- **Platform:** Nocoly SaaS (HAP), in the organisation that holds EMS. Ask the POC Lead for access.
- **EMS master:** the app named EMS. Read-only for this POC.
- **Export for the POC app:** EMS's export history, entry of **27 Nov 2026, 19:41 (UTC+8)**.
  - It was made with `hap app export --include-data`, so it holds the structure plus up to 10,000 records per table.
  - On 27 Nov every one of the 83 worksheets was under that limit: 5,557 records in all, and the largest, States, has 2,130. So no table should be cut.
  - *Verified 27 Nov:* the export is listed with a download link. Whether the records are really inside is confirmed only at import.
- **Older exports in the same history:** 17 Nov, 6 Oct and 30 Sep 2026. Do not use them. The 17 Nov one lacks the 17 Nov additions and has two faults ([`EMS-BASELINE.md`](EMS-BASELINE.md#faults-in-the-17-nov-export)).
- **POC app:** imported from a `.mdy` file on 27 Nov 2026 at 20:23 (UTC+8), then renamed. Its name carries the client name, so it is not written here; ask the POC Lead. It came from the 17 Nov export. The decision of 27 Nov, confirmed by the POC Lead on 29 Nov, is to keep it and patch it ([`PLAN.md`](PLAN.md#decisions)).
  - **Faults of the 17 Nov export, fixed on 27 Nov** *(Verified 27 Nov, HAP CLI: read back and compared step by step with EMS; not yet run in the UI)*:
    - **`Inventory - Lot/Serial from name`:** the step "Lot from name - current lot" now gets the line's related Lot/Serial Number record and continues when there is none. The decide step reads the lot's name from that step, as in EMS. Published without warnings.
    - **`Validate Scrap (Native)` and `Continue Scrap`:** Scrap Math now takes Tracking from the Template step and posts with serial, lot or none to match. The `known_untracked` check is gone, and the step's code and inputs are the same as in EMS. Both flows published without warnings.
  - **Still missing from the 17 Nov additions:** the Forecast and Inventory at Date pages, the Stock Ledger worksheet, and 15 workflows. Among them are the daily replenishment run, the stock report sync, the lot expiry alerts and the release of reservations after a scrap. They are rebuilt only where the demo needs them.
  - **Stage 1 checks** *(Verified 27 Nov, HAP CLI)*:
    - **Workflows:** on and off as in EMS, except the scheduled flows (below) and `Put In Pack`.
    - **`Put In Pack`:** *(state on 27 Nov; repaired in the copy on 29 Nov, see **Tested and fixed on 29 Nov**)* it was off and could not be published, because three steps are flagged. A branch condition reads a Transfer field that no longer exists, and two "Pack Finished" update steps set no field. EMS's design has the same three steps (see the findings below). Until this is repaired, goods cannot be put in a pack in the copy.
    - **Custom pages:** the 9 pages have the same components as in EMS.
    - **Roles:** the same 12 roles as in EMS. Members were not checked, because the CLI's role list does not return them.
    - **Not checked yet (HAP UI only):** the print templates on Transfer, the portal settings and portal users, the members named in workflow notifications, and the MyInvois and API credentials.
  - **Trimmed on 27 Nov: CRM and Activities removed** *(Verified 27 Nov, HAP CLI: read back; not yet re-tested in the UI)*:
    - **Backup first:** an app backup with data was made before anything was removed (27 Nov, 21:07, 4,481 records).
    - **Removed:**
      - the 8 CRM worksheets and the 6 Activities worksheets, and their sections;
      - their 22 workflows, among them `Calculated Probability`;
      - the CRM Pipeline and Sales Manager dashboards (both showed only CRM data);
      - the CRM tab and the Activities buttons on the Configuration Dashboard;
      - the two Orders fields that pointed at CRM (Tags and Sales Teams), and Sales Teams in the Orders rule "A template shows only what it hands on".
    - **What points at the removed sheets now:** nothing. This was checked with the CLI's reference lists and by reading the Orders and app-level workflows, the dashboard charts, and the Orders and Contacts views and rules.
    - **Restoring:** the worksheets and pages are in the app's recycle bin, the two fields in the Orders field recycle bin, and the workflows in the workflow recycle bin.
    - **The app now holds:** 7 modules, 68 worksheets, 7 custom pages and 261 workflows (236 on).
  - **Re-test on 27 Nov: passed** *(Verified 27 Nov, HAP CLI: TEST records created and the same buttons pressed that the UI uses, then every result read back; not run in the UI)*:
    - **Core flow in Kuching (KCH):**
      - The receipt reached Done and the stock went from 4 to 9.
      - The sales order was confirmed, and its delivery was created and reserved.
      - The delivery reached Done. The order showed 2 delivered and Fully Delivered, and the stock went from 9 to 7.
      - The return of 1 unit reached Done. The order showed 1 delivered and Partially Delivered, and the stock went from 7 to 8.
    - **Lot fix:** a new lot name typed on a receipt line created the lot and linked it, and the receipt posted 3 units to that lot.
    - **Scrap fix:** a scrap of 1 unit of a lot-tracked product reached Done and took 1 from that lot.
    - **A trap for CLI tests:** an order line written through the CLI needs its Unit. The UI fills it in from the product. Without it, reservation fails at the "Move Unit" step.
    - **Records the test left:**
      - receipts KCH/IN/00001 and KCH/IN/00005;
      - orders S00001 and S00002 (S00002 cancelled);
      - deliveries KCH/OUT/00002 and KCH/OUT/00004 (KCH/OUT/00004 cancelled);
      - return KCH/IN/00003;
      - scrap SCRAP/00001;
      - lot TEST-LOT-2711.

      All carry "TEST CLI re-test 27 Nov" as source document or customer reference. They go with the cleanup of test transactions (step 5).
  - **Document numbering restarted at 1 after the import** *(Verified 27 Nov)*:
    - **What happens:** the 18 auto-number fields (Transfer, Orders, Order Lines, Stock Move Lines, Stock Balances, Scrap, Packages, Batch Transfers, Reordering Rules, Putaway Rules and the POS and pricing tables) began again at 1. New records repeat numbers that imported records already carry: S00001, SML/00001 and SML/00002 now each exist twice.
    - **Impact:** the re-test found no flow that looks records up by these numbers, but the repeats confuse people and the demo.
    - **Fixed on 27 Nov** *(Verified 27 Nov, HAP CLI: read back; the next number itself not yet seen)*. The start value of 16 auto-numbers was raised above the highest number in use, through `hap app-editor` `field.update`, which reads the whole field set and writes it back with only that change:
      - Transfer and Stock Move Lines start at 300;
      - Orders and Stock Balances at 200;
      - POS Order Lines at 100;
      - Batch Transfers, Scrap, Packages, Reordering Rules, Putaway Rules, Storage Capacity Lines, Sessions, POS Orders and POS Payments at 50;
      - Pricelists and Fiscal Positions at 10.

      Order Lines and Price Rules hold no numbers and were left as they are.
- **Stage 2 builds** *(Verified 27 Nov, HAP CLI: read back and published; not run, on the Builder's instruction)*:
  - **Daily exchange rates:**
    - **Sheets:** two new sheets in Invoicing.
      - Currencies: Code, Currency Name, Symbol, Active and Base Currency. Seeded with MYR (base), USD, SGD, CNY, EUR, GBP and JPY.
      - Currency Rates: Currency Code, Rate Date, Rate (MYR per unit, 6 decimals) and Source.
    - **`Currency - daily rates (BNM)`:** runs daily at 12:30. For each active foreign currency, its sub-process `Currency Sub - store one rate` fetches Bank Negara Malaysia's 12:00 middle rate (RM per unit, divided by BNM's unit), and stores it unless a rate for that date is already stored. On days without a new rate, nothing is added and the last stored rate stays in use.
    - **Why a Code Block:** the fetch is a Code Block, because a native API step cannot pick one currency out of BNM's reply. The block calls the public BNM API and needs no key.
    - **Orders:** five new fields:
      - Order Currency, a link to Currencies;
      - Order Currency Code;
      - Exchange Rate (MYR per unit);
      - Rate Date;
      - Total in Order Currency, a formula: Total ÷ rate, because order prices stay in MYR.
    - **`Currency - order exchange rate`:** runs when an order is created or its currency or date changes.
      - MYR gets rate 1.
      - A foreign currency gets the latest stored rate on or before the order date.
      - If no rate is stored yet, the order keeps the rate it had. A step that clears it could not be built through the CLI. *(Fixed on 30 Nov: see **Three small fixes, 30 Nov**.)*
    - **Form layout** *(29 Nov, HAP CLI, read back)*: Order Currency, Exchange Rate and Rate Date sit beside Tax Mode on the Order Lines tab, and Total in Order Currency sits beside Total. Order Currency Code is hidden. Not yet looked at in the UI.
    - **First scheduled run** *(Verified 28 Nov, run history)*: the daily flow ran at 12:30, all six currency sub-runs completed, and six rates were stored.
  - **Management dashboard:** a new page in Dashboards with 13 charts copied from the existing dashboards.
    - Sales and finance KPIs: sales revenue (YTD), confirmed sales, receivables overdue, and cash received this month.
    - Inventory KPIs: late transfers, waiting transfers, open backorders, and products to replenish.
    - Larger charts: monthly sales, stock lines by location, top products, top customers, and transfers by status.
    - Margin is not shown, because it needs a costing decision first ([`PLAN.md`](PLAN.md#finance-functions-and-a-management-dashboard)).
  - **E-commerce order intake:**
    - **Sheets:** two new sheets in Sales.
      - Online Orders: Store Order ID, Platform, Customer Name, Customer Email, Customer Phone, Status, Message and a link to the Sales Order. Status is one of Received, Ready, Processed, Duplicate or Failed.
      - Online Order Lines: SKU, Quantity, Unit Price, Result, a link to the Online Order, and the Store Order ID looked up from it.
    - **How an order arrives:** the store, or a middleware such as n8n or Zapier, writes through HAP API V3. It creates the Online Order with Status Received, then its lines linked to it, then sets Status to Ready. Ready starts the flow, so the lines are always in place first. Since 1 Dec the demo does this with [`tools/store_api_order.py`](tools/store_api_order.py).
    - **`E-commerce - online order in`:** runs when an Online Order is set to Ready.
      - If a sales order already carries the Store Order ID (in Customer Reference), the Online Order is marked Duplicate and linked to it, so a repeated call creates nothing.
      - Otherwise it finds the customer by email, or creates one. It then creates the sales order: Customer Reference = Store Order ID, Tax Excluded, salesperson = whoever created the Online Order ("API" for an order written with the app's key). The warehouse is left empty, so the order ships from Shah Alam (WH).
      - Its sub-process `E-commerce Sub - add one line` matches each line's SKU to a variant's Internal Reference and adds the order line with Unit = Units. It marks the line "Added to the sales order" or "SKU not found".
      - It then confirms the order. The Status change starts the existing delivery creation and reservation.
      - Finally it marks the Online Order Processed and links the sales order.
    - **Not built yet:**
      - pushing stock per SKU back to the store;
      - sending the delivery status and tracking number back.

      Both need a sandbox store and its API. The Online Orders sheet can serve as the integration log for incoming orders; outgoing calls will need a log of their own.
  - **Supplier and customer portal** *(29 Nov, HAP UI and CLI: saved and read back; not run with a portal user)*:
    - **Portal:** it was already switched on in the copy, with no users. It is renamed "Supplier and Customer Portal" and stays invitation-only.
    - **How a user sees only their company's records:** a portal role can limit a user to records that name them in a member field. So Contacts, Orders and Transfer each got a `Portal Users` field for portal users.
      - `Portal - share order with customer users` copies the customer's Portal Users onto an order when it is created or its Customer changes.
      - `Portal - share transfer with contact users` does the same for a transfer and its Contact.
    - **Supplier role:** sees the Receipts view of Transfer, only the receipts that name them. It may edit two new Transfer fields, `Supplier Delivery Note` (attachment) and `Supplier Confirmation` (text), and nothing else. No action buttons, import, export or batch operations.
    - **Customer role:** sees the Quotations & Orders view and the Deliveries view, only the records that name them, read-only. No action buttons, import, export or batch operations. System print is left on for the Delivery Slip.
    - **To use it:** put a company's portal users in Portal Users on its Contacts record. Records created or re-linked after that are shared; older records need the field filled once.
    - **Not done:**
      - test portal users, because an invitation sends a message;
      - confirmed quantities per line: the supplier types them into one text field for now *(done later, see **Third round**)*;
      - the three older portal roles from EMS (Member, Read-only, Inventory Scanner) are untouched.
  - **Cancelling a sales order leaves its delivery open** *(Verified 27 Nov, HAP CLI)*: when a confirmed order was cancelled, its delivery stayed Ready with the stock still reserved. Cancel Transfer on the delivery released it. EMS uses the same flows, so it most likely behaves the same; that was not checked.
  - **`Auto Update/Create Route` turned off on 27 Nov:**
    - **The problem:** this flow runs whenever a warehouse is created or changed. Its code step holds a literal API key and sign, and the worksheet IDs of the EMS master, so in any copy of EMS it writes to the master's Routes and Warehouses.
    - **What was done:** it is off in the copy (read back as off). It had not run in the copy since the import.
    - **Before anyone turns it on again:** rebuild it on the copy's own sheets (see the findings below).
  - **Scheduled flows:** after the import, three were on in the copy: `MyInvois: Document Synchronization`, `Stock availability: hourly` and `Inventory - daily reservation run`. They were turned off on 27 Nov and read back as off, so that the copy neither uses workflow quota nor calls MyInvois. The EMS master was not touched.
- **Tested and fixed on 29 Nov** *(Verified 29 Nov, HAP CLI with TEST records, and the HAP UI where said)*:
  - **E-commerce order intake: passed after two fixes.**
    - Fault: the flow matched lines through a mirrored (lookup) field that was display-only, which a workflow cannot filter on, so no line was added.
    - Fix: the flow now finds lines by their link to the online order, and the two mirrored fields it reads (Store Order ID on lines, Order Currency Code on Orders) are stored.
    - Result: a test online order created the customer, a sales order with its line and tax, and a Ready delivery with one reserved move. An unknown SKU was marked "SKU not found". Sending the same store order again was marked Duplicate.
    - Seen twice: setting Status to Ready straight after creating the record did not stick, and worked when sent again. A real integration should read the status back.
  - **Order exchange rate: passed after the same fix.** An order set to SGD got the stored rate and its date. An order with no currency keeps the fields empty.
  - **Document numbering: passed.** New orders and transfers took numbers above the raised start values.
  - **Orders form: checked in the UI.** The currency fields show where they were placed.
  - **Cancelling an order: fixed in the copy.** New flow `Sales - cancelled order cancels its open transfers` runs a sub-process copy of `Cancel Transfer` on the order's transfers that are not Done. Tested: the delivery went to Cancelled.
  - **`Put In Pack`: publishes again; not run.** The deleted field was a number lock (busy at 1). A new hidden `Packing Lock` field replaces it: both `Pack Started` steps set 1, both `Pack Finished` steps set 0, and the busy check reads it. This is a reconstruction; EMS still has the fault.
  - **MyInvois:** the company record in the copy is in Pre-Production mode with Send on Confirm off, and holds no credentials. The three button flows (Send To MyInvois, Submit To MyInvois, Update MyInvois Status) are now off as well.
  - **Print templates on Transfer** *(HAP UI)*: Delivery Slip, Delivery Slip (Word), Reception Report (Word), Return Slip (Word) and Picking Operations are all present. None was rendered.
  - **Workflow notifications** *(read from the 261 flow structures of 27 Nov)*: all 72 recipients are taken from the record (the triggering user, Salesperson, Owner, Creator or an Email field). No member or department is named.
  - **TEST records added:** three online orders plus one duplicate, the customer "TEST Online Customer", orders S00202 to S00204 (all cancelled) and their three cancelled deliveries, and two order lines left unlinked by the first failed runs.
  - **HAP CLI:** version 0.9.17 moved the record commands under `hap worksheet record`.
- **Built and tested on 29 Nov, second round** *(Verified 29 Nov, HAP CLI and UI, with TEST records)*:
  - **Portal test users:** two users invited by email, one per role (Supplier, Customer). Both invitations arrived. Status: Not Activated. Password sign-in is switched on beside the verification code, and the email sender name no longer says "CRM".
  - **Mock store platform (no sandbox exists):**
    - New sheet Store Listings in Sales: SKU, Product, Stock on Store, Last Synced. Seeded with two SKUs.
    - Online Orders has three new fields: Fulfilment Status (Pending, Shipped, Cancelled), Tracking Number and Fulfilled At.
    - New flow `E-commerce - updates back to the store`, with sub-process `E-commerce Sub - stock for one listing`. It runs when a transfer becomes Done or Cancelled. If the transfer belongs to an online order, it writes Shipped with the transfer reference as tracking number, or Cancelled. Then it writes each listing's free stock in internal locations.
    - Tested: a test online order's delivery was validated; the online order showed Shipped with its tracking number, and the listing showed 22, which matched the sum of the stock balances.
    - With a real store, the two write steps become API calls to the store; the rest stays.
  - **TEST records out of the demo views:** a hidden Test Record tick box on Orders, Transfer, Online Orders and Contacts. It is ticked on the POC test records, and 25 views filter them out. Two views with grouped filters were left alone: Late Transfers, and MyInvois: details missing. The imported EMS sample records are not marked.
  - **Workflow tip:** a formula or sum step's result is referenced as `number_fx_id`.
- **Demo data, portal check and Chinese pack, 29 Nov** *(Verified 29 Nov, HAP CLI and UI)*:
  - **Demo master data** (all fictional, tagged `DEMO` in the contact Reference field):
    - 5 product categories under Goods: Building Materials, Paint, Tools, Plumbing, Electrical.
    - 10 home-improvement products with SKUs `HD-…`, prices in MYR, 10% sales tax and MyInvois classification. The two paints are tracked by lot.
    - 3 customer companies (a builder, an interior renovator, a property-services firm) and 4 supplier companies.
    - The existing warehouses are used: Shah Alam as the main warehouse and Kuching as a branch.
  - **Stock through receipts:** five supplier receipts validated (four into Shah Alam, one into Kuching), the paints with lot numbers. One more paint receipt is left Ready for the supplier to confirm in the portal.
  - **Core flow on demo data: passed.**
    - Receipt → sales order → delivery → return ran end to end. A one-item order was delivered and returned; the order went back to Not Delivered.
    - Also left in place for the demo: one order delivered, one confirmed with its delivery Ready, one quotation, and one branch order delivered from Kuching.
    - Stock balances matched every movement.
  - **Finding:** a delivery with a lot-tracked product stays Waiting ("tracked stock requires a lot/serial row") until someone picks the lot on its detail line. Odoo picks a lot itself. EMS likely behaves the same; not checked there. *(Fixed in the copy later the same day: see **Third round**.)*
  - **Online store on demo data: passed.** A demo online order became a sales order and was shipped. The store showed Shipped with the tracking number, and the listing stock went down. All ten demo SKUs are listed in the mock store. The stock sync now writes 0, not blank, when there is no stock.
  - **Portal: passed, checked in three browsers** (admin, supplier, customer). The test users signed up themselves.
    - The supplier sees only its own company's two receipts. It can fill Supplier Confirmation and upload a delivery note; every other field is read-only. A confirmation was entered and saved.
    - The customer sees only its own company's orders and deliveries, read-only.
    - Neither sees TEST records or any other company's records.
  - **Chinese language pack:**
    - English stays the base language. Simplified Chinese was filled with the platform's AI translation: sections, sheets, fields, options, views and buttons.
    - Corrections: Transfer is 调拨 (not 转移). The app's Chinese name is 仓储管理系统 (WMS), because the portal header shows the app name in Chinese.
    - A user switches with the globe icon at the bottom left. Checked in the portal: the menus, columns and statuses switch, while data such as company names stays as entered.
- **Third round, 29 Nov** *(Verified 29 Nov, HAP CLI and UI, read back)*:
  - **Roles:** completed and documented in [`RBAC.md`](RBAC.md), one row per role and sheet.
  - **Dashboards:** every chart now leaves out records with Test Record ticked, and keeps its date range. Order Lines got its own Test Record tick box, because a looked-up one stayed empty; the test order lines are ticked.
  - **`Generate a Payment Link`:** its flow is off in the copy, like the MyInvois buttons.
  - **Barcodes:** the ten demo products carry a barcode, for the Barcode Scanner page.
  - **Lots are picked automatically.** New flow `Inventory - pick a lot for a new delivery line`:
    - When a detail line of a delivery is created without a lot, it takes the oldest lot with enough free stock at that location, puts it on the line, and runs Check Availability on the transfer again.
    - It reuses Check Availability through a sub-process copy (`workflow copy --sub-process`). Lines of untracked products find no lot stock and are left alone.
    - Tested in the dry run: an order with a lot-tracked paint had its delivery Ready 14 seconds after confirmation, with no manual step.
    - **Warning for builders:** never delete a flow that calls such a sub-process copy. On 29 Nov, deleting an earlier draft of this flow also deleted the nested sub-processes that the original Check Availability shares. They were restored from the workflow recycle bin and published again. Turn such a flow off instead.
  - **Suppliers confirm quantities per line.**
    - Stock Moves has two new fields: `Supplier Confirmed Qty` (number) and `Portal Users`.
    - Two flows keep `Portal Users` on a transfer's lines the same as on the transfer: `Portal - share a new transfer line` and `Portal - share transfer lines when portal users change`. The existing receipt lines were filled once.
    - The Supplier portal role reads its own receipt lines and may edit only `Supplier Confirmed Qty` on them. The text field `Supplier Confirmation` stays for dates and remarks.
    - Checked in the supplier's browser: WH/IN/00315 shows 48 and 24 confirmed on its two lines, and nothing else is editable.
  - **Chinese pack touch-ups:** AI translation run again for empty texts only, after the new fields and flows. Corrected by hand: Backorders is 欠单 (not 缺货订单), and one field the AI left empty. Workflow names stay English.
- **Dry run by the Builder, 29 Nov** *(Verified 29 Nov, HAP CLI pressing the same buttons as the UI, on rehearsal records with Test Record ticked; the live demo records were not touched)*:
  - **Live demo records checked before and after:** quotation S00209 is still a Quotation, WH/OUT/00317 and WH/IN/00315 are Ready, SHOP-10002 has no Status, and the latest stored rate is BNM's of 27 Nov (no rates at weekends).
  - **Sales, currency, delivery, return (S00220):** Confirm answered in 3 s; the delivery WH/OUT/00329 appeared 13 s later and was Ready 2 s after that. SGD on the order brought rate 3.194 of 27 Nov, so RM 252.78 showed as SGD 79.14. Validate took 3 s, and the delivery was Done 11 s later. The return WH/IN/00330 took 139 s to reach Done, because the receipt runs putaway rules.
  - **Lot-tracked paint (S00221):** delivery WH/OUT/00331 was Ready 14 s after Confirm, with its lot picked by the new flow.
  - **Online order (SHOP-DRY-01):** set to Ready, it was Processed 11 s later with sales order S00222 confirmed. Its delivery WH/OUT/00333 was Ready at once; after Validate it was Done in 11 s, and 2 s later the online order showed Shipped, tracking number WH/OUT/00333 and the time.
  - **Finding: Delivery Status did not follow once; investigated and safeguarded the same day.**
    - **What happened:** on S00222 the line shows 1 of 1 delivered, but the order's Delivery Status stayed Not Delivered.
    - **What the logs show** *(Verified 29 Nov, line and order change logs, run history)*: the sub-process `Inventory Sub - Recompute sales line delivered` wrote Quantity Delivered at 16:23:41, exactly as on the other orders. That change did start `Orders: Invoice Status follows its lines` (16:23:47), and the order's own delivery totals were recalculated (16:23:42). But `Orders: Delivery Status follows its lines`, which watches Quantity Delivered, has no run for that change: none running, failed or rejected. Its trigger, fields and logic are correct.
    - **How often:** of all 35 sales orders in the app, S00222 is the only one out of step. Three more rehearsal orders (one of them an online order, like S00222) all reached Fully Delivered. It is a trigger that the platform dropped once, not a fault in the flow.
    - **Likely cause, found later the same day:** the organisation's monthly workflow quota ran out at 16:23, the same minute. The workflow message centre shows "500,000 executions used up" at 16:23, and other apps in the account logged "could not run because no executions remain" at 16:30 and 16:39. On the evening of 29 Nov the organisation's usage read 501,176 runs against a limit of 1,000,000, so the limit was raised after that. *Not proven:* two other POC flows did run in that same minute.
    - **Safeguard:** new flow `Orders: re-check Delivery Status after a delivery`. When a transfer becomes Done and its Source Document is a sales order, it waits 30 s, reads the order again and sets Delivery Status from the order's own totals (goods lines, units left to deliver, lines with deliveries). It reads each total through a calculation step, as the existing flow does, because a condition placed directly on a total never matched (a first version failed that way).
    - **Tested:** with the line-based flow switched off for one delivery to imitate the dropped trigger, the order (S00228) was Not Delivered right after Done and Fully Delivered 50 s later; the line-based flow was switched on again straight after and read back as on. On a normal delivery the re-check runs and changes nothing.
    - **Not covered:** a return's Source Document names the delivery, not the order, so after a return only the line-based flow updates the status.
    - **Left over:** a first attempt driven by the order's totals never ran, because changes to totals do not start workflows. It is off and renamed `ZZ obsolete - …`. S00222 and S00227 (a rehearsal order from the failed first test) were set to Fully Delivered by hand.
  - **Portals after the dry run:** the customer still sees only S00207, S00208 and their two deliveries; the supplier only its two receipts.
  - **What this changes in the run sheet:** allow 15–30 s after each button before refreshing; the order's Delivery Status updates a few seconds after the delivery is Done; and a lot-tracked order can now be confirmed live. [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md) is updated.
- **IoT demo, built last on 29 Nov** *(Verified 29 Nov, HAP CLI with test readings, and the readings list checked in the UI)*:
  - **What it shows:** devices send readings through an IoT platform, which writes them into the app by API (the same pattern as the online store). The app reacts to each reading. No real IoT platform is connected: a reading is added by hand or by script, as the platform would.
  - **Sheets,** in a new Inventory → IoT group:
    - IoT Devices: Device ID, Device Name, Device Type (Temperature Sensor, Dock Gate Reader), Location, Min Value, Max Value, Unit, Last Value, Last Reading At, Status (Online, Alert, Offline).
    - IoT Readings: Device ID, Device, Value, Tag, Read At, Alert, Result, Transfer, and a hidden Test Record tick box. View "Latest Readings", newest first, without test readings.
    - Transfer has a new field, `Arrived at Dock`.
  - **Two demo devices** in Shah Alam: `TS-WH-PAINT-01`, a temperature sensor in the paint store (WH/Stock, normal 5–35 °C), and `GATE-WH-DOCK-01`, a reader at the receiving dock (WH/Input).
  - **Flow `IoT - process a reading`,** on each new reading: finds the device by Device ID, links the reading, stamps the time, and updates the device's last value and time.
    - A sensor reading outside Min–Max ticks Alert, writes "Outside the normal range" and sets the device to Alert; a normal one writes "Normal" and sets it back to Online.
    - A dock gate reading looks up the transfer whose reference is in Tag, sets its `Arrived at Dock`, and links it; with no such transfer it raises an alert.
    - An unknown Device ID raises an alert, "Unknown device".
  - **Tested:** six readings, each processed in 8–9 s: 26.5 (Normal), 38.2 (alert, device to Alert), 27.0 (Normal, device back to Online), a gate read of WH/IN/00330 (a rehearsal return; its Arrived at Dock was set), a gate read of an unknown reference, and an unknown device. The last two are marked Test Record and hidden; the first four stay as reading history.
  - **Not done:** role access to the IoT sheets (only admins see them for now; add read access for the warehouse and management roles once the client confirms IoT), notifications on alerts (they need named recipients), and a real IoT platform.
- **Finishing items, 29 Nov evening** *(Verified 29 Nov, HAP CLI read-back and UI)*:
  - **Run sheet and narration:** the stale line saying `Generate a Payment Link` is still on was corrected; its flow is off.
  - **IoT access:** Warehouse Manager, Warehouse Operator and Management (Read-only) can now see the IoT sheets ([`RBAC.md`](RBAC.md)). Each role was rebuilt and compared with the old one: only the two IoT sheets differ. The three roles have new IDs; none had members.
  - **Quantities without trailing zeros:** Demand, Quantity and Reserved Quantity on Stock Moves, and Quantity and Quantity in Product Unit on Stock Move Lines, now hide trailing zeros. They keep their 4 or 6 decimals for unit conversions. The customer's Delivery Slip now prints 10, 100, 2, 80 instead of 10.000000.
  - **Stock move titles:** Stock Moves showed "Unnamed", because their title field, Description, is empty. A new field `Move` (transfer reference · product) is now the title, for example "WH/IN/00315 · [HD-PT-EXT5L] Weatherproof Exterior Paint Grey 5L". Existing moves were filled with the platform's Calibrate Data (allowed once per sheet every 2 hours).
  - **Role check in the UI (role preview):**
    - Warehouse Operator: its dashboard, Orders, the Inventory groups, Barcode Scanner and the IoT group; IoT Readings read-only.
    - Warehouse Manager: four dashboards, Online Orders, can add IoT devices; on a Ready delivery it sees Validate and the other buttons.
    - Management (Read-only): no New Transfer, and no buttons on a Ready delivery after the fix below.
  - **Fixed: action buttons on read-only sheets.** Management (Read-only) could see and press Validate, Cancel Transfer and the other buttons on deliveries, and Confirm and Cancel on orders. The roles' button settings had never been saved, because the CLI drops them. All buttons are now off on every sheet a role can only read: 106 role-and-sheet pairs in the 11 internal roles, set through the role editor's own save and read back per role. RBAC.md is corrected.
  - **Workflow quota:** the organisation's workflow runs are shared by all its apps, and the base quota of 500,000 a month ran out on 29 Nov at 16:23 (see the Delivery Status finding above). If it runs out on demo day, no automatic step works. The run sheet now has a check.
- **Language pack review, 29 Nov evening** *(Verified 29 Nov: every entry read back from the language pack and compared with its English source; checked in the UI in Chinese and back in English)*:
  - **Gaps filled:** the platform's AI translation had left 723 English texts with no Chinese: 451 field descriptions (the ⓘ tooltips), 46 input hints, 29 button confirmation messages, field names added after the last run (for example the stock move title `Move`), half of the workflow names, and the three rebuilt roles. All now have Chinese, written to a fixed glossary.
  - **Terms made consistent** (about 160 labels, charts and options): Transfer 调拨 (not 转移); Location 库位 (not 位置); Operation Type 作业类型; Backorder 欠单 (not 缺货订单); Delivery 交货 (Delivery Status 交货状态, options 无需交货 / 未交货 / 部分交货 / 全部交货; Delivery Slip and Delivery Address stay 送货单 / 送货地址); Package 包裹, Packaging 包装, Packing 装箱; Pricelist 价目表; Fiscal Position 财政状况; Salesperson 销售员; Payment Method 付款方式; Quotation 报价单; Online Orders 网店订单; Store Listings 网店商品; Store Order ID 网店订单号; Transfer Reference 单号; Stock & Tracking 库存与追溯.
  - **Glossary used:** Receipt 收货, Lot 批次, Serial Number 序列号, Stock Move 库存移动, Batch Transfer 批量调拨, Putaway Rule 上架规则, Reordering Rule 补货规则, Scrap 报废, Validate 验证, Ready 就绪, Done 完成. Acronyms such as SKU, SST, MyInvois, POS and IoT stay in Latin letters.
  - **English base labels:** "Transfered Packages" corrected to "Transferred Packages"; the Payments status "Canceled" and the view "POS Fulfillment & Delivery" now use British spelling like the rest of the app; an inherited, switched-off scheduled flow named "Unnamed Workflow" renamed `ZZ obsolete - scheduled bulk delete (off)`.
  - **Not translated on purpose:** data entered in records (company, product and operation type names such as "Shah Alam: Receipts"); placeholder options "Option 1–3" in the Month option set, which are placeholders in English too.
- **Stage 3 material:** the run sheet is [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md). The Chinese narration and the Chinese slides follow the same steps (nine since 30 Nov, with the finance step) and are kept outside this repository.
- **Finance on demo data, 30 Nov** *(Verified 30 Nov: HAP CLI read-back and pivot; Pay pressed in the admin browser; Management Dashboard checked in the admin browser and in the role preview of Management (Read-only))*:
  - **Fault found and fixed: online orders could not be invoiced.** `Create Invoice` made an empty draft with no customer for every order that came from the online store. Its line step counts order lines by Sequence and stops when a line has none ("filter value empty"), and the invoice takes its customer from the order's Invoice Address. The form fills both from defaults (Sequence 10, Invoice Address = Customer), but a workflow does not, so `E-commerce Sub - add one line` left Sequence empty and `E-commerce - online order in` left Invoice Address empty. Both flows now set them (Sequence 10, Invoice Address = the customer); published. Tested with TEST online order SHOP-FIN-01 → S00230: the line has Sequence 10, the order its Invoice Address, and Create Invoice made INV/2026/00016 with its line and RM 21.78.
  - **Demo order S00212** (online order SHOP-10001) got the same two values by hand, so it could be invoiced. The TEST online orders of 29 Nov keep the gap.
  - **Demo invoices and payments** (fictional, dated on the delivery day):
    - INV/2026/00017, S00207, Kontrabina Builders, RM 5,375.70, 29 Nov, 30 Days → due 29 Dec; a RM 2,000.00 deposit on 30 Nov (PBNK1/2026/00011): Partially Paid, RM 3,375.70 due.
    - INV/2026/00018, S00210, Fasilmaju Property Services, RM 601.70, 29 Nov, terms set to Immediate Payment on the invoice → due 29 Nov: Not Paid, overdue.
    - INV/2026/00019, S00212, Aiman Hakim (online order), RM 493.24, 29 Nov, paid in full the same day (PBNK1/2026/00010): Paid.
    - S00208 stays uninvoiced: it is invoiced and paid live in the new demo step 4. S00211 (returned) has nothing to invoice.
  - **Finance tiles without EMS samples:** Invoices and Payments got a hidden `Test Record` tick box (default 0, like Orders). Receivables overdue and Cash received this month now count only invoices with Test Record = 0; EMS's imported records have no value there and drop out, as they already did on the sales tiles. The dashboard now reads RM 10,715.54 sales this year, RM 9,741.40 confirmed, **RM 601.70 receivables overdue** and **RM 2,493.24 cash received this month**, the same in the role preview of Management (Read-only), which sees no buttons on an invoice.
  - **Views:** the six Invoices and Payments views (Invoices, Bills, Journal Entries, Payments, Customer Payments, Vendor Payments) leave out Test Record records. EMS's samples still show there, as they do on the other sheets.
  - **TEST records of this work** (Test Record ticked): INV/2026/00016 (S00230, paid), INV/2026/00020 (S00226, paid, the UI rehearsal), an empty draft from S00224 (cancelled), payments PBNK1/2026/00009 and PBNK1/2026/00012; online order SHOP-FIN-01, order S00230, delivery WH/OUT/00341.
  - **Timings** (UI rehearsal on S00226): Create Invoice → the draft shows in the order's Invoices tab after about 12 s; Confirm → Posted in under 5 s; Pay → the payment shows in under 10 s. Pay is a form button: the CLI cannot press it.
  - **Run sheet:** new step 4 "Invoice and payment" in [`DEMO-SCRIPT.md`](DEMO-SCRIPT.md) (S00208: Create Invoice, Confirm, Pay, then the dashboard); later steps renumbered 5–9, the demo is about 25 minutes. The Chinese narration and the Chinese slides (now 17) have the same new step.
  - **Language pack:** Chinese added for the two new fields, the same wording as Test Record on Orders.
  - **Not done:** payables (vendor bills) on demo data; the Account Lead has not set the finance scope.
- **Failed online orders, 30 Nov** *(Verified 30 Nov: flow structure read back; HAP CLI test with TEST online orders)*:
  - **`E-commerce - online order in` now ends with a check.** After adding the lines it counts the order lines that went into the new sales order (a worksheet count, read when the step runs). None → it cancels the empty sales order and marks the online order **Failed**, with the Message "No line could be added: none of its SKUs matches a product. The empty sales order was cancelled." and the link to that order. Otherwise it confirms the order and marks it Processed, as before. The two old end steps were replaced by the same steps inside the new branch. Published; the version before it (published 30 Nov, 10:19) is in the flow's history.
  - **Tested:** SHOP-FAIL-01 (one unknown SKU) → Failed in 9 s, its order S00231 Cancelled. SHOP-OK-01 (one known and one unknown SKU) → Processed, S00232 confirmed with one line, the unknown line marked "SKU not found"; S00232 was then cancelled with the Cancel button, which cancelled its delivery WH/OUT/00342. All are TEST records.
  - **Demo record:** SHOP-10003 (Aiman Hakim, a delisted SKU) is Failed, its empty order S00233 Cancelled. The run sheet shows it in step 5 as the integration log; the narration and slide notes say the same.
  - **Not covered:** an order that fails before its sales order exists (no lines at all, or a fault in the customer step) still stops without a Failed status. *(Fixed on 30 Nov for no lines and no customer email: see **Three small fixes, 30 Nov**.)*
- **Return requests, 30 Nov** *(Verified 30 Nov: HAP CLI tests with TEST records, read-back of sheet, flows and roles; portal and internal role editors in the admin browser; role preview of Management (Read-only). Not yet tried in the customer's portal browser)*:
  - **New sheet Return Requests** in Sales: Request (RR- and four digits), Delivery (required), Reason (Damaged, Wrong item, Not as described, No longer needed, Other), Details, Photos, Status (Submitted, Approved, Rejected, Return created), Response, Sales Order, Customer, Return, Portal Users, and a hidden Test Record. English hints and descriptions; Chinese in the language pack. Views: Return Requests (all, newest first) and To Review (Submitted), both without Test Record records. The links are one-way, so Transfer, Orders and Contacts got no new fields.
  - **`Returns - fill a new request from its delivery`** (on create): copies Sales Order, Customer and Portal Users from the chosen delivery and sets Submitted, so the customer's portal users see the request.
  - **`Returns - link a return to its request`** (a transfer whose Source Document starts with "Return of"): finds the delivery it returns, then that delivery's open request (not Rejected, not Return created), links the return and sets Return created. The warehouse answers a request by setting Status and Response, and creates the return with the delivery's existing Create Return button.
  - **Tested:** RR-0001 on TEST delivery WH/OUT/00341 → Submitted with S00230 and its customer in about 10 s; Create Return on that delivery made WH/IN/00343 (Draft) and RR-0001 turned Return created with the link; WH/IN/00343 was then cancelled. RR-0002 on demo delivery WH/OUT/00316 → got Kontrabina's portal user; it was then set to Rejected so that no real return can attach to it. Both are TEST records. The link flow ran only for the return, not for other transfers.
  - **Roles:** Customer portal role adds and reads its own requests (details in [`RBAC.md`](RBAC.md#portal-roles-external-users)); Warehouse Manager reads and edits all, may add, no delete or import; Management (Read-only) reads all. Read back per role; the role preview of Management (Read-only) shows the sheet with no Add button.
  - **Run sheet:** optional return request in step 7, with a warning not to press Create Return on demo deliveries. Narration and slide notes match.
  - **Still open:** the try in the customer's portal browser; Sales Manager and the other internal roles do not see the sheet yet. *(Internal roles done on 30 Nov: see **Three small fixes, 30 Nov**. Portal try done on 30 Nov: see **Portal rehearsal of the return request, 30 Nov**.)*
- **Three small fixes, 30 Nov, Builder (Li Wei)** *(Verified 30 Nov: flow structure and every new step read back, published without warnings, HAP CLI tests with TEST records; roles checked in the role preview)*:
  - **Online orders that fail before a sales order exists.** `E-commerce - online order in` (version 6) now checks the order first, right after the duplicate check:
    - A count step, "Lines on the online order", counts the Online Order Lines linked to it.
    - Branch "Any lines?": with none, the online order is marked **Failed** with the Message "No lines: the online order arrived without any order lines, so no sales order was created."
    - Branch "Customer email?": with no Customer Email, it is marked **Failed** with "No customer email: the order cannot be matched to a customer, so no sales order was created." Before this fix, an empty email stopped the run at the customer lookup, because a query with an empty filter value fails the whole run.
    - Otherwise the order goes on as before.
    - **Tested:** SHOP-NOLINES-3011 → Failed, no sales order. SHOP-NOEMAIL-3011 → Failed, no sales order and no customer. SHOP-OK-3011 → sales order S00234 confirmed with its delivery WH/OUT/00344, as before; the test sent Ready twice, so the second run marked it Duplicate, which shows the duplicate check still works. S00234 was then cancelled with its Cancel button, which cancelled WH/OUT/00344.
  - **Order exchange rate cleared when no rate is found.** In `Currency - order exchange rate`, the "no rate found" path now has a step, "Clear the rate", that empties Exchange Rate and Rate Date, so Total in Order Currency empties too. Before, the order kept its old rate.
    - **Tested** on S00235: SGD on 30 Nov gave rate 3.1948 dated 30 Nov. With the order date moved to 1 Jan 2026, before any stored rate, the rate, rate date and converted total were cleared.
    - **Not covered:** removing the currency from an order matches no path of "Which currency?", so the old rate stays. The demo never removes a currency.
  - **Return Requests for internal roles.** Sales Manager (reads all, may export), Salesperson (reads all) and Warehouse Operator (reads all) now see the sheet, with no add, edit, delete, import or batch rights. See [`RBAC.md`](RBAC.md).
    - **How:** `hap app role set-permissions` with only the Return Requests rule (hap-cli 0.9.18), one role at a time. Before and after, the whole role was read back and compared: only the Return Requests entry changed.
    - **Checked in the role preview:**
      - all three see Return Requests and its To Review view, with no "+ Record" button;
      - Warehouse Operator still sees no action buttons on sales order S00208, as before the change;
      - Sales Manager still sees none on the Ready delivery WH/OUT/00317.
    - **Not used: the role editor.** It showed Sales Manager's Transfer as Edit All and Delete All, while the stored rule and the role preview are read-only. Saving the role there could have widened it.
    - **Read-back quirk:** the CLI reads the Return Requests entry back as edit and delete "own records" with add on, for these three roles and for Management (Read-only) alike. The role preview shows no add button, and internal users own no requests.
  - **TEST records of this work** (Test Record ticked where the sheet has one): online orders SHOP-NOLINES-3011, SHOP-NOEMAIL-3011 and SHOP-OK-3011 and their two lines; order S00234 and delivery WH/OUT/00344 (both cancelled); quotation S00235 (no lines).
  - **Incident, no harm done:** a first attempt to add the count step without its action id made the flow's draft unreadable (HTTP 500 on every read). The draft was discarded with `hap workflow rollback <flow> -y`, which went back to the published version of 30 Nov, 10:46. The structure was then compared and was the same as before. The published flow kept running throughout. See the rule in [`AGENTS.md`](AGENTS.md#how-to-build).
- **Portal rehearsal of the return request, 30 Nov, Builder (Li Wei)** *(Verified 30 Nov: Delivery field read back before and after the change; create form opened in the admin browser and closed unsaved; customer portal checked with the second customer test user; requests read back with the HAP CLI)*:
  - **Second customer test user:** invited with the Customer role, for rehearsals. Added to Portal Users next to the first one on the demo customer's contact, S00207, S00208, WH/OUT/00316 and WH/OUT/00317. Its sign-in details are not written here.
  - **Found: the Delivery list offered every transfer.** On a new request in the customer portal, Delivery listed all Transfer records: other customers' deliveries, TEST records and receipts.
    - **Why:** a relation field's list of existing records follows the field's own setting, not the role's record range. Delivery had Operation Settings → Select existing records: **All**, with no Link View and no filter. *Documented:* the [help page on relation fields](https://help.nocoly.com/worksheet/control-relationship/) names the two ranges, all records or only the records the user may view, and the optional filters on top.
    - **Effect:** the first try, RR-0003, picked another customer's TEST delivery (WH/OUT/00340). The fill flow then copied that customer's name and order S00228 into the request, which the portal user can read.
  - **Fixed in the form editor** (Return Requests → Delivery):
    - Select existing records: **Viewable**, so each user is offered only the records they may view;
    - Link View: Transfer's **Deliveries** view, so only deliveries without TEST records are offered, to staff as well; a linked delivery also opens in this view;
    - Add records: off;
    - filter: Status is **Done**, so only delivered goods can be returned. In the run sheet, WH/OUT/00316 is Done, and WH/OUT/00317 is Done after step 3.
    - *Read back:* only the Delivery field's settings changed (`advancedSetting.searchrange` "1" → "0", the Link View, Add records and the filter). The save also gave each field its form position instead of the CLI's parking row 9999; the form order did not change.
  - **Tested:**
    - admin create form: the list holds the 49 Done records of the Deliveries view, with no TEST record and no receipt;
    - customer portal, after reloading the page: the list holds only WH/OUT/00316;
    - RR-0004 was sent from the portal before that reload and went to WH/OUT/00317, which is Ready. Most likely the open page still used the old settings *(assumption: nobody saw the list before the reload)*. Reload portal pages after changing a form. The fill flow set RR-0004 to Submitted 6 s after it was saved, with S00208, the customer and both portal users.
  - **TEST records:** RR-0003 and RR-0004, both set to Rejected with Test Record ticked, so no return can attach to them and they stay out of the views.
  - **Other portal form checked:** the Transfer field on Scan Requests, which the Inventory Scanner portal role fills in, was already set to Viewable.
  - **Seen, not changed:** 30 of the 49 Done records in the Deliveries view are older EMS sample deliveries numbered WH/IN/… (from POS orders and earlier samples, on delivery operation types). Staff see them in that view and in this list. Customers do not, because these records name no portal user.
- **Online order through the API, 1 Dec, Builder (Li Wei)** *(Verified 1 Dec: the script run with the app's authorization key; online order, lines, sales order, delivery and customer read back with the HAP CLI; not looked at in the UI)*:
  - **Why:** the client asked to see e-commerce integration by API, and step 5 only set an online order to Ready by hand ([`GAPS.md`](GAPS.md#1-e-commerce-integration-via-api)).
  - **Built:** [`tools/store_api_order.py`](tools/store_api_order.py), a mock store in one Python file (Python 3.8 or later, standard library only). Through HAP API V3 it does what a store or middleware does for each new order (see **E-commerce order intake** above): it creates the Online Order with Status Received, adds its lines linked to it, sets Status to Ready, then reads the order back every 3 s until the intake flow has handled it, and prints the result with the sales order.
    - It uses worksheet and field aliases, not IDs.
    - `--test` uses a TEST customer and ticks Test Record; `--line SKU:QTY:PRICE` replaces the two demo lines.
    - The default Store Order ID carries the date and time to the second, so a second run never repeats an ID.
    - Nothing in the app was changed for it.
  - **The key:** an authorization key of the POC app (app menu → API Developer Docs → Authorization Management), added by the Builder. The script reads it from `WMSPOC_APPKEY` and `WMSPOC_SIGN`, or from the file `~/.wmspoc/store-api.env` on the computer that runs it. It is never written in this repository. To stop it, disable or delete it in Authorization Management.
  - **Tested:**
    - with the Builder's HAP CLI session in place of the key: SHOP-APITEST-01 was Processed 7 s after Ready; sales order S00236 confirmed, delivery WH/OUT/00345 Ready;
    - with the app's key: SHOP-APITEST-02 was Processed 6 s after Ready, 8 s for the whole script. Sales order S00237 was confirmed (RM 565.40, Customer Reference SHOP-APITEST-02), both lines show "Added to the sales order", and delivery WH/OUT/00346 was Ready. The customer was found by email (the TEST contact made by the first run), so no second contact was created;
    - Cancel on S00237 cancelled WH/OUT/00346, and `E-commerce - updates back to the store` wrote Cancelled to the online order within seconds. The Shipped path was not run with an API order, because validating a delivery moves stock. That flow sends no notification and reads no member field *(read from its structure)*, so who created the order makes no difference to it.
  - **Found: records written with the key belong to nobody.** Their Created by is **API** and their Owner is empty. The intake flow sets the sales order's Salesperson to the online order's creator, so the Salesperson is **API** as well, and no salesperson has the order among their own. Every role that has Online Orders reads all of them, so the empty Owner hides nothing there.
    - *Decided on 1 Dec by Builder (Li Wei):* API stays as the Salesperson, because it shows that nobody typed the order. The flow is not changed ([`PLAN.md`](PLAN.md#decisions)).
  - **Run sheet:** step 5 now starts with the script, and SHOP-10002 set by hand is the fallback. A check in "Before the demo", a timing and two rows in "If something goes wrong" were added ([`DEMO-SCRIPT.md`](DEMO-SCRIPT.md)).
  - **TEST records:**
    - online orders SHOP-APITEST-01 and SHOP-APITEST-02, Test Record ticked (their lines have no such field);
    - sales orders S00236 and S00237 and deliveries WH/OUT/00345 and WH/OUT/00346, all cancelled, with Test Record ticked;
    - the contact TEST API Customer, Test Record ticked.
- **Full rehearsal run, 2 Dec, Builder (Li Wei)** *(Verified 2 Dec: every action done in the admin browser and, for step 7, in the customer portal with the second customer test user, with a screenshot of each result; records read back with the HAP CLI; the Management Dashboard and the customer portal lists checked after the TEST ticks)*:
  - **Why:** to run every step of the run sheet end to end before the dry run with the Account Lead, on records other than the demo records, and to take the screens of the presenter walkthrough.
  - **Run, on rehearsal records** (no demo record was touched):
    - step 3: quotation S00239 (the demo customer, two lines) confirmed; its delivery WH/OUT/00348 was Ready in under 20 s, with the paint lot WC-INT-2611 picked by the lot flow; validated, Done in about 15 s;
    - step 4: Create Invoice made INV/2026/00021 (about 12 s); confirmed in under 5 s and paid with PBNK1/2026/00013, RM 467.28, in under 10 s; the dashboard's cash tile followed;
    - step 5: the store script with `--test` sent SHOP-261202-014927; sales order S00240 was confirmed with Salesperson API; validating WH/OUT/00347 wrote Shipped, the tracking number and the time back to the online order in about 10 s, and Store Listings stock went down for the delivered products;
    - step 6: S00239 shown in SGD at the 1 Dec rate of 3.1997 (SGD 146.04);
    - step 7: in the customer portal, return request RR-0005 on WH/OUT/00348, Reason Damaged. The Delivery list offered only that customer's two Done deliveries. The request was Submitted, with S00239 and the customer, 5 s after it was sent, and showed under To Review in the admin browser. **More → Create Return** on the delivery made the return receipt WH/IN/00349 (Ready), and about 6 s later the request was Return created with the link, in the admin browser and in the portal;
    - step 9: a reading of 38 on TS-WH-PAINT-01 was marked Alert and set the device to Alert in about 14 s; a reading of 26 set it back to Online; a dock gate reading with Tag WH/IN/00349 set the receipt's Arrived at Dock 5 s after it was saved.
  - **Found:**
    - **A return starts from More → Create Return.** The Returns button on a delivery only lists its returns. The run sheet already said Create Return; the walkthrough had it wrong and is corrected.
    - **Create Return copies every line of the delivery:** here 2 tins of paint and the tap, although the request named one tin. Cutting the quantities before Validate was not tried. *(Open: do not show or promise it in the demo.)*
    - The return receipt was Ready at once; on 30 Nov the test return WH/IN/00343 was Draft. *(Not looked into.)*
  - **TEST records** (Test Record ticked through the API without starting flows, then read back; their stock moves are not ticked): S00239 and its two lines, WH/OUT/00348, INV/2026/00021, PBNK1/2026/00013, SHOP-261202-014927, S00240 and its two lines, WH/OUT/00347, RR-0005, WH/IN/00349 and three IoT readings.
    - *Checked afterwards:* the Management Dashboard shows its 1 Dec figures again (Sales revenue RM 10,715.54, Confirmed sales RM 9,741.40, Cash received this month RM 0.00; Transfers by status counts no TEST transfer), and the customer portal lists only the demo records (S00207, S00208, WH/OUT/00316, WH/OUT/00317, no return request).
  - **Return receipt cancelled, 3 Dec** (Builder's decision): like the 30 Nov test return, WH/IN/00349 was cancelled with Cancel Transfer in the admin browser (Test Record unticked for it, then ticked again). *Read back:* the receipt, its two moves and its two move lines are Cancelled; Test Record is ticked.
- **Compute console: started and removed, 29 Nov evening** *(Verified 29 Nov, HAP CLI and Compute CLI read-back)*:
  - **Removed at the Builder's request:** the Compute app, the `Console` section with its three sheets (Console Users, Console Texts, Console Actions), the flow `Console - issue an invite link`, and a TEST quotation made for testing. The app is back to 75 worksheets and no sales record changed.
  - **Bridge flows removed as well (29 Nov, later):** the 26 bridge flows and 24 sub-process copies are deleted (workflow recycle bin). Before each delete, every sub-process step in them was re-pointed to its own throwaway copy, because deleting a flow also deletes the flows its sub-process steps run, and these were shared with the app's own buttons (the trap in [`AGENTS.md`](AGENTS.md#how-to-build)). A test on throwaway flows showed that re-pointing a step leaves its old target untouched, and that a delete takes only the step's current target. *Verified by read-back:* the app holds 280 flows again, the same as before the console; the 30 original flows involved (the button flows, the two older copies and the flows that call them) keep the same sub-process steps and on/off state; all 20 sub-processes they share exist and are on. No button was pressed for this check. An app backup with data was taken first (29 Nov, 22:44).
  - **Learned for any later integration** *(Documented in the API reference and checked on the POC app)*: API V3 cannot press a custom button; it starts only webhook and packaged (PBP) flows, and a PBP answers the API only after its API call setting is switched on. The row list does not return rollup totals (a single-row read and the pivot call do), and it does not list portal roles, role button settings or the language pack.

## Log

| Date | Who | What happened | Evidence |
|---|---|---|---|
| 17 Nov 2026 | Nocoly | EMS demo and discussion with the client team. The four POC areas came out of it | Client request |
| 17 Nov 2026 | Nocoly | Inventory additions after the demo: scheduled replenishment, Inventory at Date and Forecast, lot expiry alerts, count conflicts, scrap of reserved stock | Tested 17 Nov in EMS |
| 27 Nov 2026 | Account Lead | The client's project lead saw the PoC and was happy. Next is a presentation in Chinese for the client's management. Nocoly runs the POC and the project | Account Lead's emails |
| 27 Nov 2026 | Builder | Read-only check of EMS: 9 modules, 83 worksheets, 11 custom pages, record counts. The scheduled flows added on 17 Nov are enabled; the multi-step routes draft is disabled | HAP CLI, 27 Nov |
| 27 Nov 2026 | Builder | Fresh export of EMS with data, for the POC app | Export in EMS history, 19:41 |
| 27 Nov 2026 | Builder | This folder | — |
| 27 Nov 2026 | Builder | POC app imported from a `.mdy` file and renamed | App log, 20:23 |
| 27 Nov 2026 | Builder (Travis) | Compared the POC app with EMS: it is the 17 Nov export. Turned off its three scheduled flows; nothing else changed | HAP CLI, 27 Nov, read back |
| 27 Nov 2026 | Builder (Travis) | Decision: keep the current copy and patch it, instead of re-importing ([`PLAN.md`](PLAN.md#decisions)) | — |
| 27 Nov 2026 | Builder (Travis) | Fixed the two faults of the 17 Nov export in the POC app (details under Environment) | HAP CLI, read back against EMS; not yet run in the UI |
| 27 Nov 2026 | Builder (Travis) | Stage 1 checks of workflows, pages and roles. `Put In Pack` cannot be published | HAP CLI, 27 Nov |
| 27 Nov 2026 | Builder (Travis) | Names next to roles in this file ([`AGENTS.md`](AGENTS.md#before-you-start)) | — |
| 27 Nov 2026 | Builder (Travis) | Trimmed CRM and Activities from the POC app, after an app backup with data (details under Environment) | HAP CLI, read back; not yet re-tested in the UI |
| 27 Nov 2026 | Builder (Travis) | Re-test of the core flow and both fixes with TEST records: passed. Found that document numbering restarted at 1, that cancelling an order leaves its delivery reserved, and that `Auto Update/Create Route` writes to the EMS master (turned off) | HAP CLI, 27 Nov; the Chrome extension was not connected, so no UI run |
| 27 Nov 2026 | Builder (Travis) | Raised the start values of 16 auto-numbers. Stage 2 started early: daily exchange rates (2 sheets, 2 flows and 5 Orders fields) and the management dashboard (13 charts) | HAP CLI, read back and published; not run |
| 27 Nov 2026 | Builder (Travis) | E-commerce order intake: Online Orders and Online Order Lines sheets, and a flow with a sub-process that creates and confirms the sales order. Portal recipe written for the UI | HAP CLI, read back and published; not run |
| 29 Nov 2026 | POC Lead | Confirmed the decision to keep the copy and patch it ([`PLAN.md`](PLAN.md#decisions)) | — |
| 29 Nov 2026 | POC Lead (AI session) | Read-only check of the copy: `Invoices: Send To MyInvois on Confirm` and the MyInvois and Stripe buttons are on; nothing in the copy changed after 27 Nov | HAP CLI, 29 Nov |
| 29 Nov 2026 | Builder (Travis) | Portal built: Supplier and Customer roles, Portal Users fields and two sharing flows. Orders currency fields placed on the form. Daily rates flow seen to run on 28 Nov | HAP UI and CLI, read back; portal not run with a portal user |
| 29 Nov 2026 | Builder (Travis) | Switched off `Invoices: Send To MyInvois on Confirm` in the POC copy, as the POC Lead asked. The MyInvois buttons still act when clicked | HAP CLI, read back |
| 29 Nov 2026 | Builder (Travis) | Ran the Stage 2 builds with TEST records and fixed two faults in the e-commerce flow. Order cancel now cancels open transfers. `Put In Pack` publishes again. MyInvois button flows off. Print templates and notification recipients checked | HAP CLI and UI, 29 Nov; portal and `Put In Pack` not run |
| 29 Nov 2026 | Builder (Travis) | Portal test users invited. Mock store built with delivery status, tracking and stock written back. TEST records hidden from 25 views. Decisions: Point of Sale stays, TEST records kept, mock store instead of a sandbox | HAP CLI and UI, 29 Nov; portal sign-up not done |
| 29 Nov 2026 | Builder (Travis) | `Put In Pack` run once on a Ready test delivery: it created a package and answered "Packed. Validate this Transfer to post stock." Language decided: English labels, Chinese narration | HAP CLI, 29 Nov |
| 29 Nov 2026 | Builder (Travis) | Demo data built and stock posted through receipts. Core flow, online store and portal tested on it. Simplified Chinese pack filled by AI translation, with two corrections | HAP CLI and UI in three browsers, 29 Nov |
| 29 Nov 2026 | Builder (Travis) | Demo run sheet (`DEMO-SCRIPT.md`) and the Chinese narration written. Online order SHOP-10002 prepared for the live demo | — |
| 29 Nov 2026 | Builder (Travis) | Roles completed and documented in `RBAC.md`: Warehouse Manager, Warehouse Operator and Management (Read-only) added; sales, accounting and POS roles rebuilt for the new sheets; two empty portal roles removed. Dashboards no longer count TEST records. Payment-link flow off. Demo products have barcodes | HAP CLI and UI, read back; role preview checked for buttons |
| 29 Nov 2026 | Builder (Travis) | Lots picked automatically on deliveries (new flow). Suppliers confirm quantities per receipt line in the portal. Chinese pack completed for the new labels. Dry run of the demo on rehearsal records: passed. Hand-over notes and run sheet updated; Chinese slides started outside the repository | HAP CLI and UI in three browsers, 29 Nov |
| 29 Nov 2026 | Builder (Travis) | IoT demo built last: IoT Devices and IoT Readings sheets, two simulated devices, and a flow that raises alerts out of range and marks a receipt as arrived at the dock. Tested with six readings | HAP CLI, read back; readings list checked in the UI |
| 29 Nov 2026 | Builder (Travis) | Language pack reviewed against the English source: 723 missing texts translated (tooltips, hints, confirmation messages, newer names), about 160 labels made consistent with one glossary, four English label fixes. Read back: no English text left without Chinese, no term conflicts | Language pack API read-back; UI in Chinese and English, 29 Nov |
| 29 Nov 2026 | Builder (Travis) | Finishing items: stale Payment Link line fixed, IoT access for three roles, quantities without trailing zeros, stock move titles, role check in the UI. Found and fixed action buttons left on for read-only roles (106 role-and-sheet pairs). Found that the organisation's workflow quota ran out at 16:23, the likely cause of the S00222 finding | HAP CLI and UI (role editor, role preview, customer portal print), 29 Nov |
| 29 Nov 2026 | Builder (Travis) | Investigated the Delivery Status that did not follow on S00222: the platform dropped one workflow trigger (1 of 35 sales orders). Added `Orders: re-check Delivery Status after a delivery` as a safety net; tested by imitating the dropped trigger | Change logs and run history; HAP CLI test on rehearsal orders S00223–S00228 |
| 29 Nov 2026 | Builder (Travis) | A Compute console for all roles was started, then removed at the Builder's request: it copied the app's own layout instead of giving users a different experience. Everything it added to the app is deleted, including its 50 bridge flows, after detaching their sub-process steps so that the app's own buttons keep their shared sub-processes (see **Compute console** above) | HAP CLI and Compute CLI read-back, 29 Nov; app backup taken first |
| 29 Nov 2026 | Builder (Travis) | Found Chinese in the English base: 26 field placeholder hints (the platform's Chinese defaults for number, select, date, member, email and attachment fields) on fields added through the CLI in earlier rounds (portal, online store, store listings, IoT, currency rates, supplier fields, packing lock). Set to English in the style the app's own fields use ("Enter a number", "Please select", "Please select date", "Select date and time", "Please select a member", "Enter an email address", "Add a file"); the Chinese stays in the language pack, where all 26 already had it. A scan of every sheet, field, option, view, button and section finds no other Chinese in the base. Rule added to `AGENTS.md` | Base read-back compared with a snapshot (only the hints changed); language pack read back (2,687 entries, 26 Chinese hints intact); English create form of IoT Devices checked in the admin browser |
| 30 Nov 2026 | Builder (Travis) | Read-only check of what remains. The app is as left on 29 Nov (75 sheets, 8 pages). Found three open items: the dashboard's finance tiles come from EMS's imported sample invoices and payments, with no invoice on any demo order; the online order intake never marks an order Failed; the customer portal has no return request. Workflow usage this month: 516,685 of 1,000,000 runs | HAP CLI read-back (invoices, payments, buttons, flow structure, workflow usage); Management Dashboard in the admin browser, 30 Nov; nothing changed in the app |
| 30 Nov 2026 | Builder (Travis) | Finance on demo data: found and fixed why online orders could not be invoiced (the online-store flows left Sequence and Invoice Address empty); invoiced S00207, S00210 and S00212, one paid, one part-paid, one overdue; Test Record on Invoices and Payments keeps EMS samples and tests out of the finance tiles and views; demo step 4 "Invoice and payment" added to the run sheet, narration and slides | HAP CLI read-back and pivot; Pay and a full UI rehearsal in the admin browser; dashboard checked as admin and in the Management (Read-only) role preview |
| 30 Nov 2026 | Builder (Travis) | Failed online orders: the intake flow now marks an online order Failed, with the reason, when none of its SKUs matches a product, and cancels the empty sales order. Demo record SHOP-10003 shows it in step 5 | Flow structure read back; HAP CLI tests SHOP-FAIL-01 and SHOP-OK-01 |
| 30 Nov 2026 | Builder (Travis) | Return requests: new Return Requests sheet, two flows (fill from the delivery; link the return when it is created), Customer portal role may add its own, Warehouse Manager answers them, Management reads them. Chinese added to the language pack. Optional demo step in step 7 | HAP CLI tests RR-0001 and RR-0002 (TEST); role editors and read-back; Management role preview; customer-portal try still to do |
| 30 Nov 2026 | Builder (Travis) | Decision: no Compute app in the POC. A one-screen sketch (a contractor reordering site materials) was shown first; then dropped. Nothing was built for it | — |
| 30 Nov 2026 | Builder (Li Wei) | Took over as Builder. Read-only check of the run sheet's "Before the demo" records: S00209 is a Quotation; WH/OUT/00317 is Ready, and S00208 has no invoice; INV/2026/00017 is Partially Paid with RM 3,375.70 due on 29 Dec; INV/2026/00018 is Not Paid and overdue; INV/2026/00019 is Paid; SHOP-10001 is Shipped, SHOP-10002 has no Status, and SHOP-10003 has the Failed message; WH/IN/00315 is Ready; rates were stored at 12:30 today. Workflow usage this month: 518,295 of 1,000,000 runs. Nothing changed in the app | HAP CLI, 30 Nov |
| 30 Nov 2026 | Builder (Li Wei) | Three small fixes: online orders with no lines or no customer email are marked Failed before any sales order is made; an order's exchange rate is cleared when no rate is stored for its date; Sales Manager, Salesperson and Warehouse Operator can read Return Requests (see **Three small fixes, 30 Nov**) | Flow read-back and publish; HAP CLI tests with TEST records; role read-back compared before and after; role preview of the three roles |
| 30 Nov 2026 | Builder (Li Wei) | Showcase coverage and gaps listed against the client's asks, with a suggested order ([`GAPS.md`](GAPS.md)) | REQUIREMENTS, STATUS and the run sheet; nothing changed in the app |
| 30 Nov 2026 | Builder (Li Wei) | Portal rehearsal of the return request with a second customer test user. Found that the Delivery list offered every transfer, other customers' included; limited it to the user's own deliveries that are Done (see **Portal rehearsal of the return request, 30 Nov**) | Field read-back before and after; admin create form; customer portal after a reload; RR-0003 and RR-0004 read back (TEST) |
| 1 Dec 2026 | Builder (Li Wei) | Online order sent live through HAP API V3: mock store script `tools/store_api_order.py`; run sheet step 5 starts with it, with SHOP-10002 by hand as the fallback (see **Online order through the API, 1 Dec**) | Script run with the app's key (SHOP-APITEST-02, Processed in 6 s) and with the HAP CLI session (SHOP-APITEST-01); HAP CLI read-back; test records cancelled and marked TEST |
| 1 Dec 2026 | Builder (Li Wei) | Decision: an online order written through the API keeps "API" as its sales order's Salesperson ([`PLAN.md`](PLAN.md#decisions)) | — |
| 1 Dec 2026 | Builder (Li Wei) | Currency change with an empty Tax Mode tried on TEST order S00238 (no lines; its state set by API for the test): refused on a quotation, saved on a sales order, the order the run sheet uses. Run sheet note and a fallback row added. Also seen: a TEST order opens read-only from the Quotations & Orders view, which hides TEST records; unticking Test Record made it editable | Save in the admin browser; rate read back by API; S00238 back to Test Record and Cancelled |
| 1 Dec 2026 | Builder (Li Wei) | Presenter walkthrough PDF from the run sheet: 19 pages with marked screens of every step (portal screens taken with the second customer test user). Kept outside this repository because the screens show the client's name | Each page checked as an image; no button pressed on demo records; app language switched to Chinese for step 8 and back |
| 2 Dec 2026 | Builder (Li Wei) | Full rehearsal run of the demo on rehearsal records, steps 1 to 9 with the customer's return request and the dock gate (see **Full rehearsal run, 2 Dec**). Found that a return starts from More → Create Return (Returns only lists returns) and that Create Return copies every line of the delivery. Run sheet timings updated | Every action in the admin browser and the customer portal, with a screenshot of each result; HAP CLI read-back; TEST ticks read back; dashboard and portal lists checked |
| 3 Dec 2026 | Builder (Li Wei) | Presenter walkthrough rebuilt from that run: 40 pages, one per action with its result. Kept outside this repository because the screens show the client's name | Each page checked as an image |

## Findings for the EMS App Owner

- **`Put In Pack`** (the button flow on Transfer), found on 27 Nov 2026 *(HAP CLI)*:
  - Its design has a branch condition on a Transfer field that no longer exists, and two "Pack Finished" update steps that set no field.
  - EMS still shows it as published (on, last changed 7 Oct), but a copy of EMS cannot publish it.
  - Whether it still works in EMS was not checked.
- **`Auto Update/Create Route`** (on Warehouses), found on 27 Nov 2026 *(HAP CLI)*:
  - **What it holds:** its code step contains a literal API key and sign, and the worksheet IDs of EMS's Warehouses and Routes.
  - **Why it matters:** every copy of EMS inherits this flow switched on, and in a copy it writes back into the EMS master whenever a warehouse is created or changed. The key itself is a secret stored inside a workflow.
  - **Suggested fix:** move the key out of the flow, or use native workflow steps, so that a copy works on its own sheets.
  - **Status:** turned off in the POC copy; not changed in EMS.
- **Document numbering after an import** (27 Nov 2026): a copy imported with data restarts every auto-number at 1. Anyone who imports EMS should set the start values afterwards.
- **Lot-tracked deliveries** (29 Nov 2026, seen in the POC copy): reservation does not pick a lot for a lot-tracked product, so the delivery stays Waiting until a lot is chosen on its detail line. Worked around in the POC copy on 29 Nov with one extra flow that picks the oldest lot with free stock (see **Third round**).
- **Cancelling a sales order** (27 Nov 2026, seen in the POC copy): the order's delivery stays reserved. EMS most likely does the same; not checked. Fixed in the POC copy on 29 Nov with one extra flow (see **Tested and fixed on 29 Nov**).
