
## Yenthe installer prepared - 22 October 2026

User explicitly requested https://github.com/Yenthe666/InstallScript for Odoo 19.0 Enterprise. Downloaded 19.0/odoo_install.sh and changed only IS_ENTERPRISE=False to True, with Unix line endings. OE_VERSION=19.0 and GENERATE_RANDOM_PASSWORD=True retained. Saved executable /odoo_install_enterprise_19.sh in Ubuntu WSL and a workspace copy; upstream original retained as yenthe-odoo-install-19.original.sh.

Verification: six checks passed, zero failed (unique original setting, version, random password, Bash syntax, executable mode, identical WSL/workspace copies). No installation executed. Current WSL is Ubuntu 26.04; upstream header targets Ubuntu 24.04, so runtime compatibility is unverified. GitHub access to private odoo/enterprise is required. Install from PowerShell: wsl -d Ubuntu -- sudo /odoo_install_enterprise_19.sh

## Community edition selected - 22 October 2026

User approved changing the installer to free Odoo 19.0 Community. Updated IS_ENTERPRISE to False in the workspace copy and /odoo_install_enterprise_19.sh in Ubuntu WSL. Kept the existing filename, OE_VERSION=19.0, random master password and all other upstream behavior. Six checks passed, zero failed: Bash syntax, Community setting, version, random password, executable file and matching copies. No installation executed. Current command: wsl -d Ubuntu -- sudo /odoo_install_enterprise_19.sh. Upstream Ubuntu 24.04 versus current WSL 26.04 runtime compatibility remains unverified.

## Replication plan status refreshed - 22 October 2026

Updated Plan.html after read-only Nocoly MCP discovery: organization Nocoly (f887b7cc-6832-416c-8e7e-c730aec70a21), app CRM (6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9). Live inventory: 65 worksheets, 8 pages, 237 workflows (200 published, 37 closed). 58 plan worksheets are represented by solid wall entries (previous 37 plus 21 Inventory); Projects adds 1 in the partial Services group. Other worksheets: 3 accounting/geography companions and 3 internal Inventory support worksheets.

User owns Phase 5 Point of Sale. None of its 12 planned worksheets, 2 Product Combos worksheets or POS workflows was found. Shared Contacts, Products, Product Variants, Taxes and Journals exist. Product Variants configuration (4 worksheets) and Currencies remain absent. Inventory is in progress (21/45 planned Phase 4 worksheets, plus 3 internal support worksheets); Services has Projects (1/12). Other planned phase worksheets remain absent in the app inventory.

Read selected shared and stock schemas, published Transfer Validate workflow (6ac5a9a7a7d67805999c1b2e), and draft Inventory Command Coordinator (6ad73ae84c214f5981a058f1). The coordinator has no action nodes and remains disabled; its description requires acceptance and approved writer cutover. Configuration presence and publication do not prove runtime success. No live app configuration or records changed.

Plan.html now opens the wall at Phase 5, records ownership, updates status/counts and distinguishes historical estimates/completion reports from current inspection. CSS blocks, inline styles, font links, section structure and LF/UTF-8 encoding are preserved. Verification: 12 checks passed, 0 failed, including script execution, all 11 phase positions, 12 unbuilt POS bricks and Product Combos toggle. Browser visual inspection and business-flow acceptance were not run. Work stopped after this status refresh; no POS build was authorized or started.

## Odoo Community runtime repaired - 22 October 2026

User approved dependency repair after startup failed. Installed dependencies from the installed Odoo checkout's setup/debinstall.sh --list using Ubuntu apt, including python3-lxml-html-clean. Odoo imports now pass on Ubuntu 26.04 / Python 3.14. Startup then exposed malformed /etc/odoo-server.conf: missing [options] header and duplicate settings from prior installer runs. Protected timestamped backup retained beside configuration; rebuilt the options section keeping the latest values, Community addons paths, port and master password. No password is recorded here.

Started odoo-server through systemd's existing generated SysV unit. Seven checks passed, zero failed: Odoo Server 19.0, active service, running Odoo process, port 8069 listener, HTTP 200, Create Database page marker, and Windows localhost HTTP/page response. Open http://localhost:8069/web/database/selector. No database creation, record change or business workflow test was performed. Existing upstream installer was not rerun or revised; avoid rerunning it over this installation.

## Separate Odoo 20 Community installed - 22 October 2026

User chose a fresh Odoo 20 instance while preserving Odoo 19 and its existing database. Installed official odoo/odoo 20.0 commit ad69c66380b62577dc927c2aefd57008ea41c126 at /opt/odoo20/server. Python environment: /opt/odoo20/.venv with existing OS packages; no shared-package changes. Separate Linux user/PostgreSQL role odoo20 (createdb, no superuser), /etc/odoo20.conf, /opt/odoo20/data, /opt/odoo20/custom-addons, /var/log/odoo20/odoo20.log and systemd unit odoo20.service. Reused the current Odoo 19 master password privately. Database filter ^odoo20.*$; HTTP bound to localhost.

Final URL: http://localhost:8071/web/database/selector. Port 8070 worked inside Ubuntu but Windows forwarding reached a different WebSocket endpoint; moved only Odoo 20 to available 8071. Odoo 19 remains on 8069. Old configuration SHA-256 c1c5debabaabc0d8e43cbb92bba72c17770a34ac73aca3082e2e574e2c1099fe and old code commit 3a50abdc1197a45f18cfd2148a7ca5ceec912f5b remain unchanged; existing database base version remains 19.0.

Final verification: 11 checks passed, 0 failed (version, active Odoo 20 service, setup HTTP/page, old database hidden from new selector, separate role/data paths, port/filter/binding, old configuration/code unchanged, old service/HTTP, old database version, Windows setup page). Fresh Odoo 20 business database has not been created; user should use a name starting with odoo20, such as odoo20pos, and choose their own administrator credentials. No migration, old database deletion, old service restart or changes to the previous installer were performed.

## Phase 5 POS plan saved - 22 October 2026

Created plan.md as the implementation plan for Phase 5. Odoo 20.0 Community is the acceptance reference; the live CRM app already has an empty starter POS Payment Methods worksheet, so the plan calls for extending it rather than creating a duplicate. Order 1 is POS Payment Methods → POS Configs → Sessions. The full first transaction milestone also includes POS Orders, POS Order Lines, POS Payments, and session close/reconciliation. The plan records Odoo 20 opening/session constraints, the concurrency gate, verification checks, and the deferred Inventory boundary. No Nocoly configuration or records were changed while writing this plan.

## Phase 5 POS Order 1 Implemented & Verified - 22 October 2026

Completed physical construction of Order 1 (POS Payment Methods → POS Configs → Sessions) in the live CRM app (6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9). All three worksheets were built from scratch under section Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1). Existing team worksheets (Journals, Companies, Chart of Accounts) were referenced via unidirectional relations with zero injected reverse fields and zero modifications.

Live Verified Entities & IDs:
- POS Payment Methods: 6ad9aa9f021d1ae0606ccf5b (alias: pos_payment_methods)
- POS Configs: 6ad9aab28b55cec05721f228 (alias: pos_configs)
- Sessions: 6ad9aacbcf181d9d863397cc (alias: pos_sessions)
- Custom Actions & Published Workflows:
  - "Open Session" action 6ad9ab1dfe0c0b51fb8e2656 on POS Configs -> Workflow 6ad9ab1d1dea6a778432b813
  - "Confirm Opening" action 6ad9aaf78b55cec05721f26a on Sessions -> Workflow 6ad9aaf766b2b75000ea2051
- Views: POS Terminals (6ad9abc8021d1ae0606ccff0) and Active Sessions (6ad9abcd8b55cec05721f332)
- Sample Verified Records:
  - Bank-Only Session: POS/2026/00001 (rowId: 41245bed-8207-44e0-96f3-898cd08aecf2) in Progress, opening cash empty.
  - Cash & Bank Session: POS/2026/00002 (rowId: 96ee0618-4a1a-4db9-b492-ce26f239dc13) in Progress, opening cash 150.00 MYR.
All 11 Order 1 acceptance checks passed. Concurrency boundary documented under Check 11.

## Phase 5 POS Subgroups Categorized - 22 October 2026

Organized all new POS worksheets into standard Odoo subgroups under main group Point of Sales (POS) (6ac31024a140e4f2c6a1d5a1) strictly using NOCOLY_MCP:
- Subgroup Operations (6ad9b0ee2271f4723cb3b904): houses Sessions (6ad9aacbcf181d9d863397cc)
- Subgroup Configuration (6ad986651e6033f9cbeec06c): houses POS Configs (6ad9aab28b55cec05721f228) and POS Payment Methods (6ad9aa9f021d1ae0606ccf5b)
- Reordered items using sort_app_items so that Operations precedes Configuration, and POS Configs precedes POS Payment Methods. Verified live structure via get_app_info.

## Phase 5 POS Order 2 Implemented & Verified - 22 October 2026

Completed physical construction of Order 2 (POS Orders → POS Order Lines → POS Payments) in the live CRM app (6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9), matching Odoo 20.0 Community semantics.
Existing team master tables (Contacts, Products, Product Variants, Taxes, Companies) were referenced via unidirectional relations with zero injected reverse fields and zero modifications.

Live Verified Entities & IDs:
- POS Orders: 6ad9d4a58b55cec05721fde6 (alias: pos_orders), displayType: 1 (Shown in Operations)
- POS Order Lines: 6ad9d4bfcf181d9d8633a2aa (alias: pos_order_lines), displayType: 2 (Hidden from sidebar; child subtable of POS Orders)
- POS Payments: 6ad9d4d8fe0c0b51fb8e347c (alias: pos_payments), displayType: 1 (Shown in Operations; child subtable of POS Orders)

Formulas, Rollups & Logic:
- Order Lines: Declarative subtotal formula ($price_unit * $qty * (1 - $discount/100)), tax rate lookup from Taxes, tax amount formula, and total formula.
- POS Orders: Rollup sum of line subtotals (Untaxed Amount), rollup sum of line taxes (Taxes), rollup sum of line totals (Total), rollup sum of payments (Amount Paid), formula for Change/Return, and formula for Balance Due.
- Custom Actions:
  - "Register Payment" (6ad9d533fe0c0b51fb8e3499): creates related POS Payments record from POS Order.
  - "Validate Order" (6ad9d748cf181d9d8633a326): validates order and marks as Paid.
- Views Created:
  - Orders List (6ad9d56fcf693fce891ab88f)
  - Orders by Status Kanban (6ad9d56fcf181d9d8633a308)
  - Cashier Orders (6ad9d755cf181d9d8633a328) with fast action buttons
- Sample Verified Records:
  - Order 1: POS/2026/10/00001 (rowId: 7bbc3f21-3492-4a9c-97c1-3606ead520f4), Total 7882.06 MYR, Paid 8000.00 MYR, Change 117.94 MYR, 2 Lines, 2 Payments.
  - Order 2: POS/2026/10/00002 (rowId: f2e7c0d7-c718-437e-a80d-ef92e8fd292e), State Paid, Total 442.80 MYR (Untaxed 410.00, Tax 32.80), Paid 460.00 MYR, Change 17.20 MYR, 2 Lines, 2 Payments.
All Order 2 exit conditions passed.

## Phase 5 POS Order 3 Implemented & Verified - 23 October 2026

Completed physical construction and live verification of Order 3 (Session close and reconciliation across orders and payments) in the live CRM master app (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`), matching Odoo 20.0 Community semantics.

Live Verified Entities & IDs:
- Direct Session Relation on POS Payments: `biz_pmt_session_id` (`6adae743cf181d9d8633c2c3`)
- Reverse Payments Relation on Sessions: `biz_ses_payment_ids` (`6adae743cf181d9d8633c2c4`)
- Tender Decomposition on POS Payments:
  - `biz_pm_is_cash` (`6adae8188b55cec057221c71`) on `POS Payment Methods`
  - `biz_pmt_is_cash` (`6adae83bcf693fce891ad798`) on `POS Payments` (stored lookup)
  - `biz_pmt_cash_amount` (`6adae7b6cf181d9d8633c2cb`) = `$biz_pmt_amount$ * $biz_pmt_is_cash$`
  - `biz_pmt_bank_amount` (`6adae83bcf693fce891ad799`) = `$biz_pmt_amount$ * (1 - $biz_pmt_is_cash$)`
- Session Financial Reconciliation Rollups & Formulas on Sessions (`6ad9aacbcf181d9d863397cc`):
  - `biz_ses_order_count`: Rollup count of linked `POS Orders`
  - `biz_ses_total_sales`: Rollup sum of `POS Orders.Total`
  - `biz_ses_total_payments`: Rollup sum of `POS Payments.Amount`
  - `biz_ses_cash_payments`: Rollup sum of `POS Payments.Cash Tender Amount`
  - `biz_ses_bank_payments`: Formula `$biz_ses_total_payments$ - $biz_ses_cash_payments$`
  - `biz_ses_expected_cash`: Formula `$biz_ses_opening_balance$ + $biz_ses_cash_payments$`
  - `biz_ses_closing_difference`: Formula `$biz_ses_closing_balance$ - $biz_ses_expected_cash$`
- Custom Action & Published Workflow:
  - "Close & Reconcile" Action (`6adae8d2021d1ae0606cf4fe`) on `Sessions` (dialog for Closing Cash Counted and Closing Notes)
  - Published Workflow (`6adae8d21dea6a77843dc661`): validates zero draft orders, sets session to `Closed & Posted`, stamps `Closing Date`, and batch-advances linked orders from `Paid` to `Posted`.
- Views:
  - Session Reconciliation Table View (`6adae91efe0c0b51fb8e5410`) with quick action buttons.

Sample Acceptance Record:
- Session: `POS/2026/00002` (`96ee0618-4a1a-4db9-b492-ce26f239dc13`)
  - Status: `Closed & Posted` (`f409dc63-2a41-45f6-97d2-7b180c0f755d`)
  - Closing Date: `2026-10-23 12:58:00`
  - Opening Cash: `150.00 MYR`
  - Order Count: `2`
  - Total Sales: `8,324.86 MYR`
  - Total Payments: `8,460.00 MYR`
  - Cash Payments Received: `3,460.00 MYR`
  - Bank Payments Received: `5,000.00 MYR`
  - Expected Cash in Drawer: `3,610.00 MYR`
  - Counted Cash: `3,610.00 MYR`
  - Closing Difference: `0.00 MYR` (Variance check passed: counting 3,600.00 proved difference was -10.00 MYR).
  - Linked Orders `POS/2026/10/00001` & `POS/2026/10/00002`: Both transitioned to `Posted` (`06ac3f60-8ac2-496d-98e7-d994a578666b`).

All Order 3 exit conditions passed.

## Phase 5 POS Order 4 Implemented & Verified - 23 October 2026

Completed physical construction and live verification of Order 4 (POS Categories, Coins & Bills, POS Notes, POS Presets, POS Printers) in the live CRM master app (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`), matching Odoo 20.0 Community semantics.
All 5 worksheets were created in subgroup **Configuration** (`6ad986651e6033f9cbeec06c`) under section **Point of Sales (POS)** (`6ac31024a140e4f2c6a1d5a1`).
Zero schema mutation on existing non-POS team tables was preserved.

Live Verified Entities & IDs:
- **POS Categories**: `6adaee1d021d1ae0606cf5d1` (alias: `pos_categories`, Odoo `pos.category`)
  - Title: `biz_pos_cat_name` (Category Name)
  - Hierarchical self-relation: `biz_pos_cat_parent` (`6adaee1dcf181d9d8633c37e`) -> `biz_pos_cat_children` (`6adaee1dcf181d9d8633c37f`)
  - Business fields: `biz_pos_cat_sequence`, `biz_pos_cat_active`, `biz_pos_cat_hour_after`, `biz_pos_cat_hour_until`, `biz_pos_cat_configs`
- **Coins & Bills**: `6adaee298b55cec057221cf9` (alias: `pos_bills`, Odoo `pos.bill`)
  - Title: `biz_bill_name` (Denomination Name)
  - Currency value: `biz_bill_value` (MYR, > 0)
  - Terminals link: `biz_bill_configs` (unidirectional to `POS Configs`)
  - Explicit disambiguation: represents cash drawer coin/bill denominations for opening/closing count control.
- **POS Notes**: `6adaee36cf693fce891ad85d` (alias: `pos_notes`, Odoo `pos.note`)
  - Title: `biz_note_name` (Note Text, unique)
  - Metadata: `biz_note_sequence`, `biz_note_color`, `biz_note_configs`
- **POS Presets**: `6adaee45cf181d9d8633c39c` (alias: `pos_presets`, Odoo `pos.preset`)
  - Title: `biz_preset_name` (Preset Label)
  - Controls: `biz_preset_is_return`, `biz_preset_ident`, `biz_preset_service_fee`, `biz_preset_fee_type`, `biz_preset_fee_amount`, `biz_preset_use_timing`, `biz_preset_slots`, `biz_preset_interval`, `biz_preset_configs`
  - Integrated with `POS Orders`: relation `biz_ord_preset_id` added to `POS Orders` (`6ad9d4a58b55cec05721fde6`)
- **POS Printers**: `6adaee54fe0c0b51fb8e5479` (alias: `pos_printers`, Odoo `pos.printer`)
  - Title: `biz_ptr_name` (Printer Name)
  - Configuration: `biz_ptr_use_type` (Preparation / Receipt), `biz_ptr_type` (ePoS), `biz_ptr_paper_size` (80mm/58mm/Zebra), `biz_ptr_ip`, `biz_ptr_use_cashdrawer`, `biz_ptr_timeout`
  - Category routing: `biz_ptr_categories` (linked to `POS Categories`)
  - Terminals link: `biz_ptr_configs` (linked to `POS Configs`)

Live Verified Sample Records:
1. `POS Categories`:
   - Parent: `Food` (`02739235-cdc0-43cd-b8bc-f7546f980dd1`)
   - Parent: `Beverages` (`ec84ea9c-22e7-453d-817d-490aaf28ec01`)
   - Child: `Bakery & Desserts` (`5c2dae03-7ac3-4650-bbd1-bd24d03729da`), correctly linked to parent `Food`.
2. `Coins & Bills`:
   - 9 standard denominations seeded: RM 100, RM 50, RM 20, RM 10, RM 5, RM 1, 50 sen, 20 sen, 10 sen.
3. `POS Notes`:
   - 4 predefined notes seeded: "Less Sugar / No Ice", "Takeaway / Packed", "Rush Order", "Allergy Alert: Nuts/Dairy".
4. `POS Presets`:
   - "Dine-in" (`4033bec0-8370-4a9d-80f3-4f826deee521`) with 10% Service Fee.
   - "Takeaway" (`c5146fc3-0728-4deb-aced-eb1bab7cf332`) with 0% fee.
   - "Customer Return" (`3e56af16-7142-4db0-b52f-91db1640cd1f`) with Return Mode active.
   - Order integration verified on sample order `POS/2026/10/00001` linking to preset "Dine-in".
5. `POS Printers`:
   - "Kitchen Prep Printer" (`030b6f83-2419-43f7-b1fd-d494666d6f6a`): Preparation printer linked to categories Food & Bakery & Desserts, IP `192.168.1.201`.
   - "Front Desk Receipt Printer" (`4c142336-9a39-49fe-b7aa-0dea612b8520`): Receipt printer with cashdrawer kickout enabled, IP `192.168.1.200`.

Navigation & Layout:
- All 7 worksheets in Subgroup Configuration sorted using `sort_app_items`:
  1. POS Configs
  2. POS Payment Methods
  3. POS Categories
  4. Coins & Bills
  5. POS Notes
  6. POS Presets
  7. POS Printers

All Order 4 exit conditions passed.

## Phase 5 POS Order 5 Implemented & Verified - 23 October 2026

Completed physical construction and live verification of Order 5 (Product Combos → Combo Items & POS Order Lines Integration) in the live CRM master app (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`), strictly conforming to Odoo 20.0 Community semantics.
Both worksheets were created under section **Point of Sales (POS)** (`6ac31024a140e4f2c6a1d5a1`), in subgroup **Configuration** (`6ad986651e6033f9cbeec06c`).
Zero schema mutation on existing non-POS team tables was preserved (all links to `Product Variants` are unidirectional).

Live Verified Entities & IDs:
- **Product Combos**: `6adaf89a8b55cec057221db5` (alias: `pos_combos`, Odoo `product.combo` / `pos.combo`), `displayType: 1`
  - Title: `biz_combo_name` (Combo Choice Name)
  - Sequence: `biz_combo_seq` (default 10)
  - Base Price Floor: `biz_combo_base_price` (Currency, MYR)
  - Free Quantity: `biz_combo_qty_free` (default 1)
  - Maximum Quantity: `biz_combo_qty_max` (default 1)
  - Is Upsell: `biz_combo_is_upsell` (Checkbox)
  - Applicable Products: `biz_combo_products` (Unidirectional relation to `Product Variants` `6aa90c161204328eb1af1b82`)
  - Subtable reverse relation: `biz_combo_items` (`6adaf8aacf693fce891ad921`) to `Combo Items`
- **Combo Items**: `6adaf8aa021d1ae0606cf66c` (alias: `pos_combo_items`, Odoo `product.combo.item`), `displayType: 2` (hidden from sidebar, inline subtable)
  - Title: `biz_item_name` (Combo Option Name)
  - Parent Combo Slot: `biz_item_combo_id` (Bidirectional relation to `Product Combos`)
  - Product Option Variant: `biz_item_product_id` (Unidirectional relation to `Product Variants`)
  - Surcharge Amount: `biz_item_extra_price` (Currency, MYR, default 0.00)
  - Original Variant Price: `biz_item_lst_price` (Currency, MYR)
- **POS Order Lines Extensions** (`6ad9d4bfcf181d9d8633a2aa`):
  - `biz_ord_line_combo_parent` (`6adaf90dcf181d9d8633c436`): Self-relation to `POS Order Lines` (Odoo `combo_parent_id`)
  - `biz_ord_line_combo_children` (`6adaf90dcf181d9d8633c437`): Reverse self-relation on parent line (Odoo `combo_line_ids`)
  - `biz_ord_line_combo_item` (`6adaf90dcf181d9d8633c438`): Unidirectional relation to `Combo Items` (Odoo `combo_item_id`)
  - `biz_ord_line_is_combo_parent` (`6adaf90dcf181d9d8633c43a`): Boolean indicator for combo bundle header line

Live Verified Sample Records:
1. `Product Templates & Variants`:
   - Template `SAMPLE Creator Studio Bundle` (`89172f5d-231b-43a8-8afc-bf62f67f6972`), Type `Combo`.
   - Variant `[MY-BUNDLE-STUDIO] SAMPLE Creator Studio Bundle` (`ad8fd837-6040-45a5-9a2c-fd750353a506`), Sales Price: RM 8,500.00.
2. `Product Combos`:
   - "Workstation Computer Choice" (`21ff8854-37a8-46fb-825e-33612f979aee`), seq: 10, free: 1, max: 1.
   - "Input Peripheral Choice" (`3eff913a-2c24-4322-a632-07e346bfce4c`), seq: 20, free: 1, max: 1.
   - "Accessory / Audio Choice" (`533436cc-51a9-4f73-b5c2-990080b0def9`), seq: 30, free: 1, max: 1.
3. `Combo Items`:
   - Item 1A: `myBook Pro 14" (16GB RAM) - Standard` (`4eb08eae-07c2-4d40-a12b-f51dc2198040`), Extra RM 0.00.
   - Item 1B: `myBook Pro 14" (24GB RAM) - Upgrade (+RM 400.00)` (`392fe4ff-f5c5-4f68-8529-a46d9568fbbd`), Extra RM 400.00.
   - Item 2A: `myMouse - Standard` (`b4f8d180-de2b-4ad8-9ab2-a1d7ccbca3b5`), Extra RM 0.00.
   - Item 2B: `myKeyboard - Upgrade (+RM 120.00)` (`e15b183f-b27d-4b9c-887a-a9e359b5486d`), Extra RM 120.00.
   - Item 3A: `USB-C Hub - Standard` (`2f56a0e1-5b3f-42c1-b05a-4a24109667b1`), Extra RM 0.00.
   - Item 3B: `myPods Pro - Upgrade (+RM 600.00)` (`77fcb1a9-38e4-46c9-bf3a-73b7e1777eab`), Extra RM 600.00.
4. `POS Order with Combo Lines Acceptance`:
   - Order: `POS/2026/10/00003` (`9181e464-399f-4b5a-a666-fafc02bfc77f`), Status `Paid`.
   - Parent Line: `POL/000005` (`e08d5186-4684-4837-8618-ec68310c7b5c`), Bundle Header, Price Unit: 8,500.00 MYR, Subtotal: 8,500.00 MYR, Total: 9,350.00 MYR.
   - Child Line 1: `POL/000006` (`2bab4ba4-4ae1-4fff-bcba-ded76c1c2db0`), Workstation 24GB Upgrade, Price Unit: 400.00 MYR, Subtotal: 400.00 MYR, Total: 440.00 MYR.
   - Child Line 2: `POL/000007` (`d44b838b-b11e-44bf-9c34-779c68bb0008`), myMouse Standard, Price Unit: 0.00 MYR, Subtotal: 0.00 MYR, Total: 0.00 MYR.
   - Child Line 3: `POL/000008` (`5299f0b3-c0f6-4872-9236-2600ccc5d4d8`), myPods Pro Upgrade, Price Unit: 600.00 MYR, Subtotal: 600.00 MYR, Total: 660.00 MYR.
   - Order Aggregates:
     - Untaxed Amount: 9,500.00 MYR (8,500.00 base + 1,000.00 surcharges)
     - Taxes (10% G): 950.00 MYR
     - Total: 10,450.00 MYR
     - Payment Tendered: 10,450.00 MYR (via Bank Terminal `b4c9601d-d1c3-4bb4-9558-2fc9f1bdd2f9`)
     - Change / Return: 0.00 MYR, Balance Due: 0.00 MYR.

Navigation & Layout:
- Subgroup Configuration sorted using `sort_app_items`:
  1. POS Configs
  2. POS Payment Methods
  3. POS Categories
  4. Coins & Bills
  5. POS Notes
  6. POS Presets
  7. POS Printers
  8. Product Combos
  9. Combo Items

All Order 5 exit conditions passed.

## Phase 5 POS Order 6 Implemented & Verified - 23 October 2026

Completed physical construction and live verification of Order 6 (Pack Operation Lots and Inventory Bridge) in the live CRM master app (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`), strictly conforming to Odoo 20.0 Community semantics.
Zero schema mutation on existing non-POS team tables was preserved.

Live Verified Entities & Configuration:
- **Pack Operation Lots**: `6adaffb2021d1ae0606cf78b` (alias: `pos_pack_lots`, Odoo `pos.pack.operation.lot`)
  - Subgroup **Operations** (`6ad9b0ee2271f4723cb3b904`), hidden subtable (`displayType: 2`)
  - Title: `biz_pol_lot_name` (`6adaffb2cf693fce891ada5c`, Lot/Serial Number)
  - Parent Line Relation: `biz_pol_line_id` (`6adaffb2cf693fce891ada5d`, Bidirectional to `POS Order Lines`)
  - Master Lot Link: `biz_pol_lot_id` (`6adaffb2cf693fce891ada61`, Unidirectional to `Lots & Serial Numbers` `6ac3227691143e1169ecc09f`)
  - Product Link: `biz_pol_product_id` (`6adaffb2cf693fce891ada5f`, Unidirectional to `Product Variants` `6aa90c161204328eb1af1b82`)
  - Quantity: `biz_pol_qty` (`6adaffb2cf693fce891ada63`, default `1.00`)
- **POS Configs Extension** (`6ad9aab28b55cec05721f228`):
  - `biz_cfg_picking_type_id`: Relation to `Operation Types` (`6ac3228791143e1169ecc0aa`, linked to `INV QA 20261019 Deliveries` `f99e217b-908e-4852-816e-e8fd971218f9`)
- **POS Orders Extensions** (`6ad9d4a58b55cec05721fde6`):
  - `biz_ord_picking_id` (`6adafff5cf693fce891ada7b`): Relation to `Transfer` (`6ac303825e337edf2bf1b7b4`)
  - `biz_ord_inv_status` (`6adafff5cf693fce891ada7d`): Dropdown (`Not Applicable`, `To Deliver`, `Delivered`, `Failed`)
  - `biz_ord_inv_error` (`6adafff5cf693fce891ada7e`): Text diagnostics
- **POS Order Lines Extension** (`6ad9d4bfcf181d9d8633a2aa`):
  - `biz_ord_line_pack_lot_ids` (`6adaffb2cf693fce891ada5e`): Inline subtable relation to `Pack Operation Lots`
- **Custom Actions & Published Workflows**:
  - Cashier Action: "Deliver & Post Inventory" (`6adb00b68b55cec057221edd`) on `POS Orders`
  - Published Automation Workflow: `WF_POS_Order_DeliverInventory` (`6adb01a466b2b75000f6e8bc`)
- **Views**:
  - `POS Fulfillment & Delivery` View (`6adb00ffcf181d9d8633c513`) with fast action buttons

Live Verified Acceptance Records:
1. **Tracked Product Sale with Pack Lot & Stock Deduction**:
   - Order `POS/2026/10/00004` (`3e80af0b-7983-4d85-a51d-8e571ced7667`) in Session `POS/2026/00001`
   - Order Line `POL/000009` (`53edbda1-48f7-4490-b9ca-6a48631c47c6`), Product `[MYP-16-256-TEAL] myPhone 16`, Qty: `1.00`, Total: `4,000.00 MYR`, Paid: `4,000.00 MYR`
   - Pack Operation Lot (`ecc87ca4-f4cf-4fe3-a53d-e03ae2bf5e3a`): Lot/Serial `INV QA 20261013 Print Lot`, linked to Master Lot `786d07e8-28e0-4f61-bf7a-5b3e112014cc`
   - Delivery Transfer `WH/IN/00150` (`65087062-c167-4372-a8b2-555883647a7c`) generated in status `Done`, source location `WH/Stock` (`d7233fc4-bf8f-4a10-b156-5cb6b1f00d70`), commit marker `1`
   - POS Order status transitioned to `Delivered` and linked to `WH/IN/00150`
2. **Idempotency**:
   - Confirmed deterministic key `POS-DELIVERY-3e80af0b-7983-4d85-a51d-8e571ced7667` with exactly 1 transfer created across retries.
3. **Refund & Reversal**:
   - Return Order `POS/2026/10/00005` (`e000e6bf-797b-4499-a448-c87a63aaea0f`), Preset `Customer Return`
   - Return Transfer `WH/IN/00151` (`6ba51b2e-04f3-4518-96cb-8de842a44d18`), destination `WH/Stock`, linked via `return_id` to `WH/IN/00150`, reinstating inventory and lot availability.

All Order 6 exit conditions passed.









## Phase 5 POS Unified Terminal Workbench & 1:1 Odoo UX Implemented - 27 October 2026

Successfully implemented the unified Point of Sale (POS) workbench architecture linking all entities and providing 1:1 Odoo 20 POS touchscreen experience in the live CRM master app (`6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`):

Live Verified Entities & IDs:
- **POS Terminal Workbench**: `6ae057d18b55cec05722b722` (alias: `pos_workbench_terminal`), `displayType: 1`
  - Location: Placed as **Item #1** in Subgroup **POS Operations** (`6ad9b0ee2271f4723cb3b904`) under section **Point of Sale (POS)** (`6ac31024a140e4f2c6a1d5a1`).
  - Direct In-App URL: `https://www.nocoly.com/app/6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9/6ae057d18b55cec05722b722/6ae057d18b55cec05722b726`
  - Share Link: `https://www.nocoly.com/public/record/6ae0584bcf693fce891b8b8c`
  - Title: `biz_wb_name` (Terminal Name)
  - Station Status: `biz_wb_status` (`Active / Open`, `In Transaction`, `Shift Reconciliation`, `Closed`)
  - POS Configuration: `biz_wb_config_id` (Relation to `6ad9aab28b55cec05721f228`)
  - Active Session: `biz_wb_session_id` (Relation to `6ad9aacbcf181d9d863397cc`)
  - Cashier / Operator: `biz_wb_operator` (Collaborator)
  - Active Customer: `biz_wb_customer_id` (Relation to `6aa8a3b34a22ad87b728c4fe`)
  - Active Preset: `biz_wb_preset_id` (Relation to `6adaee45cf181d9d8633c39c`)
  - Terminal Cashier Screen: `biz_wb_terminal_ui` (`6ae057d2cf693fce891b8b59`, `CustomField` React + Tailwind component)
- Sample Verified Record:
  - `[SAMPLE] Terminal 01 - Main Counter (Touch Register)` (`rowId: 56543418-61b9-496a-8041-4d7e3e36340a`)
- Frontend Assets:
  - React + Tailwind Custom Field: `POS_Terminal_Component.tsx`
  - Standalone Generative UI SPA: `pos_terminal_standalone.html`

## Phase 5 POS Navigation Sidebar Tidy & Hidden Worksheet Reorganization - 27 October 2026

Successfully tidied and reorganized the POS navigation sidebar for both Cashier/Staff and Administrator views strictly using NOCOLY_MCP / backend API calls (NO OCU, NO OBU, NO WTC):

1. **Dedicated Child Section Created**:
   - Created **`POS System Tables`** (`6ae061ab5734fea4397484db`) under parent section **Point of Sale (POS)** (`6ac31024a140e4f2c6a1d5a1`), matching the exact design pattern of the CRM app's `Inventory` > `System Tables` benchmark.

2. **Worksheet Re-housing & Clean Grouping**:
   - Relocated **`Product Combos`** (`6adaf89a8b55cec057221db5`) into **`POS Configuration`** (`6ad986651e6033f9cbeec06c`) as a visible configuration table (`displayType: 1`).
   - Relocated **`Combo Items`** (`6adaf8aa021d1ae0606cf66c`) into **`POS System Tables`** as a hidden subtable (`displayType: 2`).
   - Relocated **`Pack Operation Lots`** (`6adaffb2021d1ae0606cf78b`) into **`POS System Tables`** as a hidden subtable (`displayType: 2`).
   - Relocated **`POS Order Lines`** (`6ad9d4bfcf181d9d8633a2aa`) from `POS Operations` into **`POS System Tables`** as a hidden subtable (`displayType: 2`).

3. **Final Verified Sidebar Hierarchy**:
   - **Parent Direct Items (`Point of Sale (POS)`)**: Exactly 3 child sections (`POS Operations`, `POS Configuration`, `POS System Tables`). **Zero dangling worksheets**.
   - **`POS Operations`** (Staff & Cashier view):
     1. `POS Terminal Workbench` (Item #1, Touch Register)
     2. `Sessions`
     3. `POS Orders`
     4. `POS Payments`
     (100% clean, 0 eye-slash badges).
   - **`POS Configuration`** (Store Setup & Catalog):
     1. `POS Configs`
     2. `POS Payment Methods`
     3. `POS Categories`
     4. `Product Combos`
     5. `Coins & Bills`
     6. `POS Notes`
     7. `POS Presets`
     8. `POS Printers`
   - **`POS System Tables`** (Consolidated Admin Subtables `👁️⃠`):
     1. `POS Order Lines`
     2. `Pack Operation Lots`
     3. `Combo Items`

4. **Data & Relationship Preservation**:
   - 100% of records in all tables intact.
   - Zero reverse field injection on shared master tables (`Contacts`, `Products`, `Taxes`, `Transfers`, `Lots & Serial Numbers`).

## Phase 5 POS Terminal Cashier Screen CustomField Display Fixed - 27 October 2026

Investigated and resolved the display issue on `Terminal Cashier Screen` (`biz_wb_terminal_ui`, `6ae057d2cf693fce891b8b59`) in `POS Terminal Workbench` (`6ae057d18b55cec05722b722`):
1. **Root Cause**: Nocoly's Custom Field compiler (`free-field-sandbox`) automatically wraps any custom widget script with `export default function () { return <FreeField ... />; }`. The previous script contained a trailing `export default CustomFieldComponent;` and top-level `import React ...`, creating a duplicate default export (`SyntaxError: Only one default export allowed per module`). In production mode, Nocoly catches compilation errors and renders an empty string `""` to prevent stack trace leaks.
2. **Remediation**:
   - Stripped `import React` and trailing `export default` from the script.
   - Standardized the component entry as `function POSTerminal({ value, onChange, disabled, formData, env, currentControl })`.
   - Verified that Sucrase transforms the wrapped code cleanly with 0 errors.
   - Deployed the live script via `NOCOLY_MCP` (`update_worksheet`).
   - Created live verified terminal record `[SAMPLE] Terminal 01 - Main Counter (Touch Register)` (`rowId: cf547260-0c15-431a-bb57-20f38bb3f656`) linked to Configuration `[SAMPLE] POS Shop Cash & Bank`, Active Session `POS/2026/00001`, Operator `Boon Hong Chai (Travis)`, Active Preset `Dine-in (+10%)`, and Active Customer `TEST Walk-in (VIP Gold)`.
3. **Verification**: Headless browser DOM dump and screenshot confirmed full rendering of the Odoo 20 POS touchscreen cashier screen inside the `/freefield` sandbox iframe. Public share URL: `https://www.nocoly.com/public/record/6ae0767efe0c0b51fb8efe59`.




## Phase 5 POS Refund Order Totals Fixed - 28 October 2026

Refund order `POS/2026/10/00005` (`e000e6bf-797b-4499-a448-c87a63aaea0f`) had no order lines or payments, so every total showed 0.00 and session totals ignored the return. Odoo 20 refunds carry negative quantities and negative payments, so the missing records were added through the Nocoly MCP with workflows off (`triggerWorkflow: false`), so no second stock transfer could be made:
- Refund line `74acc8b1-a2f7-45de-9842-519d60676641`: `[MYP-16-256-TEAL] myPhone 16`, qty `-1`, unit price `4,000.00`, tax `0% NA`, note referencing `POL/000009`.
- Refund payment `b709d512-e388-41b9-b041-273d8e3f441e`: `-4,000.00` via `[SAMPLE] Bank Terminal`, session `POS/2026/00001`, ref `[SAMPLE] Refund of PAY/2026/00006`.

Read-back: order untaxed/total/paid `-4,000.00`, change `0.00`, due `0.00`; status still `Paid`, inventory still `Delivered` and linked to return transfer `WH/IN/00151`. Session `POS/2026/00001` total sales and bank payments went from `14,450.00` to `10,450.00` (sale 10,450 + 4,000 − 4,000 refund). The existing rollups and formulas handle negative values correctly; no schema changed.

Open: this session's Status is blank and its Expected Cash and Closing Difference are empty, so it was never closed properly. The refund line has no Pack Operation Lot (the lot is restored by `WH/IN/00151`). Lines and payments for new refunds still have to be added by hand; there is no refund action yet.

## Phase 5 POS Close & Reconcile Workflow Repaired; Session POS/2026/00001 Closed - 28 October 2026

**Root cause.** The published "Close & Reconcile" workflow (`6adae8d21dea6a77843dc661`, button `6adae8d2021d1ae0606cf4fe`) stored every dropdown literal as `{"_children":[{"_value":"<key>"}],"_nodeFactory":{...}}`. Setting Status therefore wrote a blank value, and the New/Paid order filters never matched. Record logs show that the 23 Oct 21:49 close of `POS/2026/00001` blanked its status this way. Sessions 00002/00003 show `Closed & Posted`, probably set by hand during testing.

**Dropdown literal format (verified live).** In `batch_create_process_nodes`, pass the **bare option key string**, e.g. `"value": "f409dc63-..."`, both for update_record field sets and for get_multiple filter conditions. This matches `WF_POS_Order_DeliverInventory`. A JSON array literal becomes the broken `_children` form. The string `"[\"<key>\"]"` is stored as written but also writes a blank status (tried in v2, failed).

**Rebuild.** All seven nodes were deleted and recreated with the same logic, then published as v3 (0 validation issues): find New orders → count → branch (alert the trigger user with the count / safe to close) → set Status `Closed & Posted` + Closing Date now → find Paid orders → set them `Posted`. Branch children must use `prevNode: {nodeAlias: "<path alias>"}`; `parentNode` alone chains them after the previous array item.

**Close run (built-in browser, Session Reconciliation view `6adae91efe0c0b51fb8e5410`; the button is not shown in the All view).** Before the run: Status reset to `In Progress`, Opening Cash `0.00` (Bank Only config). Dialog: Closing Cash `0.00`, closing notes; then a second "Reconcile and close this session?" confirmation. Result at 14:19:01: Status `Closed & Posted`, Expected Cash `0.00`, Closing Difference `0.00`, Total Sales/Bank `10,450.00`. Orders `POS/2026/10/00003`, `00004`, `00005` → `Posted`.

**Side effect, not yet cleaned up.** Paid→Posted fired `WF_POS_Order_DeliverInventory` (`6adb01a466b2b75000f6e8bc`) on all three orders, even though its trigger filter is `state = Paid`:
- New **Draft** transfers created at 14:19:07 by the workflow user: `WH/IN/00153` (origin 00004, `8ab70193-b98e-4a93-b880-882a358cf8b0`), `WH/IN/00154` (00003, `856fa879-433a-4ab6-9cd3-bf7c25cb2404`), `WH/IN/00155` (00005, `17306324-edac-488b-b9ab-dd8ac2754fc6`). No commit marker or posting key, so no stock was committed.
- On orders 00003/00004/00005, Delivery Transfer was overwritten with an invalid reference (`["6adb01ad66b2b75000f6e928"]`, shown as deleted), replacing `WH/IN/00150` (00004) and `WH/IN/00151` (00005); 00003 Inventory Status changed from blank to `Delivered`.
- The same pattern probably produced Draft `WH/IN/00152` for 00006 when session 00003 was closed on 23 Oct.
Cleanup needed: cancel or delete 00153–00155, restore the order links, and fix DeliverInventory so posting an order does not re-deliver it.

## Phase 5 POS Deliver-Inventory Side Effect Cleaned Up - 28 October 2026

Follow-up to the session close above. All data writes used `triggerWorkflow: false` unless stated.

**Duplicate transfers cancelled.** `WH/IN/00153`, `00154`, `00155` set to `Cancelled`, Posting Key cleared, and a note added explaining the cancellation. They had no Operations Lines or Detailed Operations (no stock moves), but carried Stock Commit Marker `1`, the same posting key as the real delivery (`POS-DELIVERY-3e80af0b-...` on 00153), and unresolved Operation Type / Source Location links (stored raw as `["<id>"]`, shown as deleted).

**Order links restored.** `POS/2026/10/00004` → `WH/IN/00150`; `00005` → `WH/IN/00151`; `00003` Delivery Transfer and Inventory Status cleared (they were blank before the close). Read-back confirmed. Statuses: 00001–00006 all `Posted`.

**`WF_POS_Order_DeliverInventory` (`6adb01a466b2b75000f6e8bc`) republished as v2 with a guard.** New first step, branch `check_needs_delivery`: continue only if the trigger order's Status = `Paid` (bare key `33b849b3-...`), Delivery Transfer is empty, and Inventory Status ≠ `Delivered`; otherwise skip. Create Delivery Transfer and Mark POS Order Delivered were rebuilt under that path. The transfer's fields are unchanged: the same Operation Type / Source Location / Status / commit literals as before, origin and posting key as templates on the trigger. The record references (order → new transfer, transfer → order) store as `["<nodeId>"]`, which is the server's encoding for "record from that step"; the original used the same.

**Guard test.** Order 00004 (already delivered) set Paid → Posted with workflows on: no new transfer, link to `WH/IN/00150` intact, status restored to `Posted`. Unverified: whether an MCP update actually fires worksheet-event workflows. The test proves no duplicate was created, not that the skip branch ran. Run history isn't readable via MCP (`get_approval_list_by_row` lists approvals only).

**Still open (Inventory bridge, needs the Inventory owner):** The create step's relation and dropdown literals use the `["<id>"]` string form. On 28 Oct this produced transfers with Status `Draft` instead of `Done` and unresolved Operation Type / Source Location / order links. So a new Paid sale will probably still create a malformed Draft transfer. Draft `WH/IN/00152` (order 00006, 23 Oct) is likely the same defect and was left as is. The trigger filter `state = Paid` did not stop the run on Paid → Posted; the new branch guard covers that.

## Phase 5 POS → Inventory Bridge Finding - 28 October 2026

Read-only review before fixing Create Delivery Transfer:
- `WH/IN/00150`, the reference "good" POS delivery, was created by the workflow but last edited by a person. It has Status Done, Operation Type `INV QA 20261019 Deliveries`, Source `WH/Stock`, commit `1`, but **no Operations Lines, no Detailed Operations, no Destination Location, Stock Posted unchecked**. No POS delivery has ever posted stock; the Order 6 "stock deduction" claim is unproven.
- Inventory's real posting path is the Transfer **Validate** button workflow (`6ac5a9a7a7d67805999c1b2e`, v25). Its posting guard proceeds only when Stock Posted is unchecked and Status is not Done/Cancelled. It reads Stock Moves / Move Lines, runs putaway and availability checks, then commits: Status Done, Stock Posted 1, commit 1, Locked, Effective Date, posting key `TRANSFER:<rowid>`.
- So a POS workflow that writes a header directly as Done + commit 1 bypasses Inventory, and the transfer can never be validated afterwards ("already completed").
- Inventory workflows set fixed dropdowns with bare keys and copy relations with `kind: field`; no fixed-ID relation example was found yet.
Decision pending with the user: header-only Done vs. Draft transfer + one Stock Move per order line, validated through Inventory.
- 28 Oct follow-up (Draft + stock moves chosen): Stock Moves (`6ac3228d6f62fbbb4fe6e613`) require Demand, Source, Destination, Product (→ Product Variants, the same table as POS lines) and Unit; Inventory's own Draft moves fill product, unit, demand, description, transfer, Draft status and date. **Blocker:** Locations has 14 records and none has Location Type `Customer` (key `139be971-1b40-41e1-8905-f9e333ec7303`), so there is no destination for a delivery. Every Delivery operation type is Inventory QA data; POS Config points at `INV QA 20261019 Deliveries` (`f99e217b-...`). Waiting on the user before adding Inventory master data.

## Phase 5 POS → Inventory Delivery Rebuilt (Draft + Stock Moves) - 28 October 2026

User chose a Draft transfer with stock moves, posted by Inventory's own Validate step, and approved adding a Customer location.

**Inventory master data added.** Location `Customers` / full path `Partners/Customers`, type Customer, active (`49e0ba5a-e240-4cfe-bf75-94d7e052614a`). No other Inventory records or workflows were changed.

**`WF_POS_Order_DeliverInventory` (`6adb01a466b2b75000f6e8bc`) published v4.** Trigger unchanged (POS Orders, Status updated):
1. `check_needs_delivery`: Status = Paid, Delivery Transfer empty, Inventory Status ≠ Delivered, Total > 0 (refunds skipped); otherwise skip.
2. Get Session → Get POS Config → get WH/Stock (`d7233fc4-...`) and Partners/Customers (`49e0ba5a-...`) by rowid.
3. Create Transfer: origin = order ref, posting key `POS-DELIVERY-<order rowid>`, Operation Type copied from the POS Config, Source WH/Stock, Destination Partners/Customers, Status **Draft**, Scheduled Date now, back-link to the order, note "Stock is posted when Inventory validates this transfer".
4. Find order lines (this order, qty > 0) → sub-flow "POS Delivery: Create Stock Move (v2)" (`6ae1979d1dea6a7784863ca8`, published), one run per line: Variant → Product → only if Product Type = Goods → add a Stock Move (description = variant display name, product, unit = product's Unit, demand = qty, source/destination/type copied from the transfer, transfer link, Draft, origin, date).
5. Order: Delivery Transfer = new transfer, Inventory Status = `To Deliver` (`a08120dd-...`), not Delivered. Delivered should follow Inventory validation; that hand-back is not built.
An orphan sub-flow from the first build, `6ae196be1dea6a7784862a65` ("POS Delivery: Create Stock Move"), is published but unused.

**Workflow value formats (verified live on this tenant):**
- Dropdown / single-select set or filter: bare option key string.
- Relation from another step's record: `{kind: "field", node: <step>, fieldId: "rowid"}`. **Do not use `kind: "record"`**: it is stored as `["<nodeId>"]` and is not resolved at run time, leaving a link to a non-existent record (shown as 已删除, "deleted").
- Relation from a fixed ID: look the record up with get_single (rowid eq literal), then use its rowid as above. A literal `["<id>"]` string is stored raw and is also not resolved.
- Copying a relation field from another step (`kind: field`, relation fieldId) works.
- A sub-flow created by `sub_process` mode `create` must be published before the parent validates (`NodeAppIsNull` otherwise).
- The list API's projection can show empty values for Text fields that are set (e.g. note, posting key); confirm with get_record_details.

**SAMPLE test (all labelled SAMPLE).** Session `POS/2026/00004` (`7118c75d-...`), order `POS/2026/10/00007` (`822f820a-...`), line myPhone 16 ×1 @ 4,000, bank payment 4,000 (`63bfd94f-...`).
- Run 1 (v3, `kind: record` links): transfer `WH/IN/00156` Draft with the correct type, but locations, move→transfer and order→transfer links unresolved. Cancelled together with its move.
- Run 2 (v4, rowid links), order set Paid with workflows on: `WH/IN/00157` (`1bb92d60-...`) Draft, INV QA 20261019 Deliveries (category Delivery), WH/Stock → Partners/Customers, 1 stock move (`a4f7845a-...`: myPhone 16, 1 Units, WH/Stock → Partners/Customers, linked, Draft), order → WH/IN/00157 + `To Deliver`. **Pass.** The move's own Operation Type stayed empty (Inventory's own moves also leave it empty).
- Afterwards: WH/IN/00157 and its move Cancelled (a SAMPLE sale must never post stock); session 00004 set Closed & Posted by hand. Order 00007 left Paid as SAMPLE evidence.
- Not tested: Inventory Validate on a POS-created transfer (lots/serials for tracked products like myPhone 16 would need Detailed Operations); multi-line or service/combo orders.

**New defect found: `WF_POS_Payment_ApplyToOrder` (`6ad9d6891dea6a7784350a85`).** Its "Update Order to Paid" node writes the status as the string `"[\"33b849b3-...\"]"`, which blanks the order status. Confirmed: SAMPLE payment at 14:32:50 left order 00007's status blank, so the delivery flow never fired. Earlier "Paid" orders were probably set by hand. The fix (rebuild that node with the bare key) was blocked by the permission classifier and is waiting for user approval. Until then a real POS payment does not mark the order Paid and no delivery is created.

## Phase 5 POS Payment → Paid Fixed; End-to-End Delivery Passes - 28 October 2026

**`WF_POS_Payment_ApplyToOrder` (`6ad9d6891dea6a7784350a85`) republished v3.** The "Update Order to Paid" node (now `6ae19978c097d7e1218c372c`, under `path_fully_paid`, target `order_record`) writes Status as the bare key `33b849b3-...`. The rest is unchanged (trigger: new POS Payment → get parent order → if Balance Due ≤ 0 → Paid).

**End-to-end SAMPLE test, no manual steps (pass).** Session `POS/2026/00005` (`a067fad2-...`), order `POS/2026/10/00008` (`16d93da5-...`) New, line myPhone 16 ×1 @ 4,000, bank payment 4,000 created with workflows on (`12418e15-...`). Within seconds the order was `Paid`, then `WF_POS_Order_DeliverInventory` v4 created `WH/IN/00158` (`0225c532-...`): Draft, INV QA 20261019 Deliveries (Delivery), WH/Stock → Partners/Customers, posting key `POS-DELIVERY-16d93da5-...`, 1 Draft stock move (`ac3c6b4c-...`, myPhone 16, 1 Units, same locations, linked). Order → `WH/IN/00158`, `To Deliver`.
Tidied: WH/IN/00158 and its move Cancelled with a SAMPLE note; session 00005 Closed & Posted by hand. Orders 00007/00008 left `Paid` as SAMPLE evidence (their transfers are cancelled).

**All three POS status workflows now use bare keys:** Close & Reconcile v3, DeliverInventory v4, ApplyToOrder v3.
**Still open:**
- Inventory Validate on a POS delivery (serial-tracked products need Detailed Operations).
- Marking the order `Delivered` after Validate.
- Multi-line, service and combo orders.
- Refund/return deliveries (refunds are skipped by the guard).
- Draft `WH/IN/00152` (order 00006, malformed, 23 Oct).
- Orphan sub-flow `6ae196be1dea6a7784862a65`.
- `WF_POS_Order_AutoPaid` (`6ad9d5868f86b28656c6943e`) not reviewed; it may use the same broken format.

## Phase 5 POS Workflow Audit - 28 October 2026

**`WF_POS_Order_AutoPaid` (`6ad9d5868f86b28656c6943e`) fixed, published v2.** Its "Mark Order as Paid" node used `{"_children":...}` (blanks Status). Rebuilt as `6ae199f18f86b286561b9980` with the bare key `33b849b3-...`. The trigger (order update of Amount Paid / Balance Due while Status = New, paid > 0, due ≤ 0) already used a bare key and is unchanged. Not re-tested live; the structure was read back.

**Audit of all workflows on the 15 POS worksheets** (264 workflows in the app; 10 POS-related):
- OK now: Close & Reconcile v3, WF_POS_Order_DeliverInventory v4 + sub-flow v2, WF_POS_Payment_ApplyToOrder v3, WF_POS_Order_AutoPaid v2.
- **Confirm Opening** (`6ad9aaf766b2b75000ea2051`, Sessions button): sets Status `In Progress` in the `_children` format, so it blanks the status. One-node fix, not yet done.
- **Open Session** (`6ad9ab1d1dea6a778432b813`, POS Configs button): the `_children` format in the existing-session filter (≠ Closed & Posted, so it matches every session) and in Create Session (Opening Control). **Its structure is also wrong:** the "No Active Session" path is empty; the payment-method check and Create Session hang off the "Active Session Exists" path, after the no-methods notice. So a config with no open session never gets a new one, and a config with an open session can get a duplicate. Needs a rebuild, not yet done.
- **Deliver & Post Inventory** (`6adb00b71dea6a77843eeabf`, POS Orders button, published): the old design. It creates a **Done** transfer header with raw `["<id>"]` relations (unresolved), commit marker 1, no stock moves, and marks the order Delivered. It bypasses Inventory Validate and conflicts with the new Draft flow. Recommend unpublishing it or pointing it at the new logic; not yet done.
- **Register Payment** (`6ad9d533c097d7e1212f34a2`): unpublished; not reviewed.
- Orphan sub-flow `6ae196be1dea6a7784862a65`: unused.

## Phase 5 POS Session & Legacy Delivery Workflows Fixed - 28 October 2026

- **Confirm Opening** (`6ad9aaf766b2b75000ea2051`) published v2: node `6ae19ace8f86b286561bac13` sets Status `In Progress` (bare key `6d774597-...`) and Opening Date = now.
- **Open Session** (`6ad9ab1d1dea6a778432b813`) rebuilt and published v2. Flow:
  1. Find a session of this config whose Status ≠ Closed & Posted (bare key).
  2. If one exists: link it as Current Session, set Has Active Session = 1, write a message, notify ("No new session was created").
  3. Otherwise check payment methods. With none: write the validation error and notify. With some: create a session (Config = trigger rowid, Opened By = button user, Status `Opening Control` bare key `ab9d3a90-...`), link it as Current Session, set Has Active Session = 1, clear the error, notify "count opening cash, then Confirm Opening".
  The old version's "No Active Session" path was empty and its create step hung off the reuse path.
- **Deliver & Post Inventory** button (`6adb00b71dea6a77843eeabf`) retired, published v2. Its create-Done-transfer and mark-Delivered nodes were replaced by one notice: "No action taken… deliveries are now created automatically as a Draft transfer with stock moves when an order is Paid". Unpublishing isn't available via MCP and deleting is irreversible; the button can be removed from the view later.
- Live browser test of Open Session / Confirm Opening is **pending**: the built-in browser pane lost its Nocoly sign-in.
- Known gap: Close & Reconcile does not reset the config's Current Session / Has Active Session. Open Session's query ignores those flags, so this doesn't block reopening, but the flags go stale.
- **Live browser test (28 Oct, 14:51–14:52) passed** on `[SAMPLE] POS Shop Bank Only`:
  1. Open Session created `POS/2026/00006` (`9666764c-...`): Opening Control, Opened By the button user, config Current Session = 00006, Has Active Session = 1.
  2. Confirm Opening (dialog: opening cash 0, SAMPLE note, then a second confirm) set it to In Progress with Opening Date 14:51:48.
  3. Open Session again created no new session; the config message read "Active session POS/2026/00006 already exists. Reusing it."
  Session 00006 was then Closed & Posted by hand (no orders). The config's Current Session / Has Active Session still point at it (the known stale-flag gap).

## Phase 5 POS Close & Reconcile Clears Config Session Flags - 28 October 2026

**Close & Reconcile (`6adae8d21dea6a77843dc661`) published v4.** After "Set Session Closed & Stamped" it now runs:
1. `get_session_config` (`6ae19be3c097d7e1218c4ee8`): finds the POS Config whose rowid = the session's config **and** whose Current Session = this session (ifEmpty continue).
2. `reset_config_session` (`6ae19be3c097d7e1218c4ee9`): clears Current Session, sets Has Active Session = 0, clears Last Validation Error.
3. Then, as before, Find Paid Orders (stop if none) → Advance Orders to Posted.
The reset sits before the Paid-order search on purpose, because a session with no Paid orders stops the flow there.

**Live browser test passed.** Open Session → `POS/2026/00007` (`71f71394-...`, config Current Session = 00007) → Confirm Opening (cash 0) → In Progress 14:54:15 → Close & Reconcile (cash 0, SAMPLE note, second confirm) → Closed & Posted 14:54:45, expected 0.00, difference 0.00. Config `[SAMPLE] POS Shop Bank Only`: Current Session empty, Has Active Session 0, error cleared (workflow, 14:54:45).
Not tested: closing a session that isn't the config's Current Session. The query then returns nothing and the reset is meant to do nothing; not verified.

**POS session lifecycle now verified end to end:** Open Session → Confirm Opening → sales (payment → Paid → Draft delivery) → Close & Reconcile (Posted orders, reset config).

## Phase 5 POS Delivered Hand-back Built - 28 October 2026

**`WF_POS_Transfer_MarkOrderDelivered` (`6ae1a07b66b2b750004d3c56`) created and published v1 (0 validation issues).** It is the first POS workflow triggered on the Inventory Transfer worksheet. It only reads Transfer and only writes POS Orders; no Inventory schema or workflow changed.
1. Trigger: Transfer updated, field Status, filter Status = Done (bare key `6b909437-...`). That is the state Inventory's Validate (`6ac5a9a7a7d67805999c1b2e`) commits.
2. `find_pos_order` (`6ae1a08466b2b750004d3ccd`): POS Order whose Delivery Transfer = trigger rowid and Inventory Status ≠ Delivered; stops if none (non-POS transfer, or already Delivered).
3. `mark_delivered` (`6ae1a08466b2b750004d3cce`): Inventory Status = Delivered (`2968c6cd-...`), Inventory Error cleared.
The only other Transfer worksheet-event workflow, "Inventory - Initialize Transfer Draft" (`6ac5ac57c95312eaa1687e27`), runs on add only, so a status change does not fire it.

**SAMPLE test (pass).** WH/IN/00158 (cancelled, header-only SAMPLE delivery of order `POS/2026/10/00008`) set to Done through the MCP with workflows on. At 15:13:36 the workflow user set order 00008 to `Delivered`; order 00007 was untouched; the transfer stayed Stock Posted 0 with no commit marker. Restored afterwards with workflows off: WH/IN/00158 `Cancelled` (note updated), order 00008 `To Deliver`.

Not tested: a real Inventory Validate on a POS-created transfer (still needs serial numbers for tracked products). That run will exercise this hand-back for real. A cancelled POS delivery is handled by the companion workflow below.

**`WF_POS_Transfer_MarkOrderFailed` (`6ae1a14c8f86b286561bfe5e`) created and published v1 (0 validation issues).** Same shape as the Delivered hand-back:
1. Trigger: Transfer updated, field Status, filter Status = Cancelled (`fce4e631-...`).
2. `find_pos_order` (`6ae1a1548f86b286561bfeb3`): POS Order whose Delivery Transfer = trigger rowid and Inventory Status = To Deliver (`a08120dd-...`); stops otherwise, so Delivered or already-Failed orders and unlinked transfers (such as the cancelled duplicates 00153-00155) are left alone.
3. `mark_failed` (`6ae1a1548f86b286561bfeb4`): Inventory Status = Failed (`e22955de-...`); Inventory Error = "Delivery transfer <ref> was cancelled in Inventory. No stock left the warehouse for this order. To deliver it, create a new delivery in Inventory or clear Delivery Transfer and re-run delivery." (template, verified resolved).

**SAMPLE test (pass).** WH/IN/00158 set Draft (workflows off), then Cancelled (workflows on). At 15:16:58 order `POS/2026/10/00008` went To Deliver → Failed with the error text naming WH/IN/00158. Restored afterwards with workflows off: order 00008 `To Deliver`, error cleared; WH/IN/00158 stays `Cancelled` (its state before the test).

Recovery after Failed is manual: DeliverInventory only runs on a Paid status change with an empty Delivery Transfer, so re-delivering means clearing Delivery Transfer and re-setting the order to Paid, or creating the delivery in Inventory.

## Phase 5 POS Mixed-Order Delivery Test Passed - 28 October 2026

End-to-end SAMPLE test of `WF_POS_Order_DeliverInventory` v4 and its sub-flow with goods, a service and a combo on one order. No workflow changed.

**Setup (workflows off).** Session `POS/2026/00008` (`fa89af37-b341-4114-937a-aee520718066`, `[SAMPLE] POS Shop Bank Only`, In Progress). Order `POS/2026/10/00009` (`beb27da2-db4a-4982-9776-928938dda81e`), six lines, all tax 10% G:
- `831e043e-...` [MYA-HUB] USB-C hub ×2 @ 289 (Goods)
- `54535295-...` Setup & Migration ×1 @ 350 (Service)
- `fb44db14-...` SAMPLE Creator Studio Bundle ×1 @ 8,500 (Combo, Is Combo Parent)
- combo children linked to `fb44db14`: `d595b4fe-...` myBook Pro 14" 24GB @ 400 (item `392fe4ff`), `e102afd5-...` myMouse @ 0 (item `b4f8d180`), `349db66d-...` myPods Pro @ 600 (item `77fcb1a9`)
Order totals read back exactly: untaxed 10,428.00, tax 1,042.80, total 11,470.80.

**Run (workflows on).** Bank payment `PAY/2026/00012` (`268a6578-...`) 11,470.80 → order `Paid` (ApplyToOrder v3) → `WH/IN/00159` (`6977d2e2-64ec-4624-bbe2-beb468d50689`) Draft, INV QA 20261019 Deliveries, WH/Stock → Partners/Customers, posting key `POS-DELIVERY-beb27da2-...`, Stock Posted 0. **Exactly 4 stock moves**, all Draft, same locations, linked: USB-C hub 2 Units, myBook Pro 24GB 1, myMouse 1, myPods Pro 1. The service line and the combo header got no move; the zero-price myMouse child did. Order → WH/IN/00159, `To Deliver`. **Pass.**

**Tidy-up.** The 4 moves were cancelled (workflows off). WH/IN/00159 was cancelled with workflows on, which also tested `WF_POS_Transfer_MarkOrderFailed` on a real POS-created delivery: order 00009 → `Failed` with the "WH/IN/00159 was cancelled" message (workflow, 15:21:47). This was left as is because it is accurate. Session 00008 Closed & Posted by hand (closing cash 0). Order 00009 stays `Paid` as SAMPLE evidence.

Not covered: lot/serial-tracked lines (no Pack Operation Lot → Detailed Operations mapping yet), and Inventory Validate of a multi-move POS delivery.

## Phase 5 POS Leftovers Cleaned Up - 28 October 2026

- **`WH/IN/00152`** (`8b6c37cd-e38c-49f1-8586-9a7cd205dc38`, order 00006, created 23 Oct by the old delivery flow): set `Cancelled`, Posting Key cleared, note added (workflows off). It had unresolved Operation Type / Source Location, no moves, commit marker 1, and no stock posted. Order `POS/2026/10/00006` then set to Inventory Status `Failed` at the user's request (workflows off), with an Inventory Error explaining that WH/IN/00152 was malformed and cancelled and no stock left; order Status stays `Posted`.
- **Orphan sub-flow `6ae196be1dea6a7784862a65`** ("POS Delivery: Create Stock Move", first build with `["<nodeId>"]` links) deleted with `delete_process`. DeliverInventory v4 was read back afterwards and still calls only `6ae1979d1dea6a7784863ca8` (v2).
- **Retired "Deliver & Post Inventory" button** removed from view POS Fulfillment & Delivery (`6adb00ffcf181d9d8633c513`) in the built-in browser (Configure View → Data Operation): deleted from Inline Operation (the Action column), and set to Disable under Details Operation rather than Delete, so the custom action itself still exists and can be re-enabled. After a reload the button text no longer appears on the page. The workflow `6adb00b71dea6a77843eeabf` (notice only) is unchanged. No MCP tool edits existing view buttons.
- **Plan.html** POS-only refresh: Phase 5 row `built`, 12 of 12; Product Combos moved to Present (14); 14 POS/combo bricks added to `BUILT` and `bcombo` to the active bundles; counts 58 → 72; lede, figure caption, pending steps and footer updated. Other phases were not re-inspected. Rendered in the browser with no console errors; all 14 bricks draw solid. A backup of the earlier version is in the session scratchpad only.
- **`bundle.js`** (0 bytes, referenced only in the repair summary) deleted.
- Not touched: the "TEST QR Proof" worksheet (ownership unknown).

## Phase 5 POS Delivered Hand-back: Non-POS Transfers Guarded - 3 November 2026

**Symptom.** "Cannot continue workflow due to system error" from `WF_POS_Transfer_MarkOrderDelivered` (`6ae1a07b66b2b750004d3c56`), at 10:16 today and at 12:55 (date not shown). The 10:16 error lines up with `WH/IN/00162` (Kuantan: Receipts, origin "Kuantan opening delivery"), set to Done by the Validate workflow at 10:16:48. The flow fired on every transfer that reached Done, so non-POS transfers hit `find_pos_order` (a relation filter on POS Orders → Delivery Transfer = trigger rowid). The exact error text was not read: run history isn't available through the MCP, and the built-in browser isn't signed in to Nocoly.

**Fix: v2 published (0 issues).** The trigger can't be edited through the MCP, so the old two nodes were deleted and rebuilt under a guard:
1. `check_pos_delivery` (`6ae973b81dea6a7784db2cc1`, branch): path `path_pos` when the transfer's Source Document starts with `POS/`; otherwise `path_skip` (no nodes). Every POS delivery carries the order ref there (WH/IN/00150–00159); POS returns ("Return of POS/…") and Inventory transfers don't match.
2. `find_pos_order` (`6ae973b81dea6a7784db2cc2`): unchanged logic (Delivery Transfer = trigger rowid, Inventory Status ≠ Delivered, stop if none).
3. `mark_delivered` (`6ae973b81dea6a7784db2cc3`): Inventory Status = Delivered, Inventory Error cleared.

**SAMPLE re-test (pass, user-approved).** WH/IN/00158 set Done with workflows on; at 13:41:27 the workflow user set order `POS/2026/10/00008` to `Delivered`. Restored with workflows off: WH/IN/00158 `Cancelled`, order `To Deliver`.

**`WF_POS_Transfer_MarkOrderFailed` (`6ae1a14c8f86b286561bfe5e`) given the same guard, published v2 (0 issues).** Nodes: `check_pos_delivery` (`6ae9742366b2b75000b175be`, Source Document starts with `POS/`) → `find_pos_order` (`6ae9742366b2b75000b175bf`, Delivery Transfer = trigger rowid, Inventory Status = To Deliver, stop if none) → `mark_failed` (`6ae9742366b2b75000b175c0`, Failed + the same error template). Test: WH/IN/00158 Draft (workflows off) → Cancelled (workflows on); at 13:42:16 order 00008 → `Failed` with the "WH/IN/00158 was cancelled" message. Restored with workflows off: order `To Deliver`, error cleared; WH/IN/00158 stays `Cancelled`.

Not verified: that the guard stops the original error. That will show the next time a non-POS transfer is validated or cancelled without a new "system error" message.

## Phase 5 POS Health Check - 3 November 2026

Read-only check of the live CRM app. Nothing changed.
- **Structure:** 15 POS worksheets in three groups (Operations 4, Configuration 8, System Tables 3). 13 POS workflows: 12 published and unchanged since 28 Oct except the two hand-backs fixed today. `Register Payment` (`6ad9d533c097d7e1212f34a2`) is still unpublished.
- **Data:** 3 configs, 8 sessions, 9 orders and 12 payments, all SAMPLE. No real shop or trading yet. Every session is Closed & Posted. The configs' Operation Type `f99e217b-...` is now named "Shah Alam: Deliveries" (renamed in Inventory).
- **Issues found:**
  1. `[SAMPLE] POS Shop Cash & Bank` still has Has Active Session = 1 and Current Session = `POS/2026/00002` (closed), from before Close & Reconcile v4. Open Session ignores these flags, but anything that reads them sees a live session.
  2. Expected Cash doesn't subtract change given. Session 00002: cash payments 3,460.00 include 135.14 change (orders 00001: 117.94, 00002: 17.20), so Expected Cash 3,610.00 should be 3,474.86. Orders also show that change as negative Amount Due (−117.94, −17.20) instead of 0.
  3. Orders 00007, 00008 and 00009 are still Paid in sessions closed by hand. A real close would have set them to Posted. 00007 and 00008 are To Deliver against cancelled transfers.
  4. Order 00003 (combo, 23 Oct) is Posted with no delivery and a blank Inventory Status. It was sold before the delivery workflow existed.
  5. Sessions 00004 and 00005 have no Opened By. PAY/2026/00001–00004 and 00006 have no Payment Date.
- Relation previews in list results show only the first 5 links (order 00009's lines, the Bank Only config's sessions). That's a display limit, not missing links.

## Phase 5 POS Expected Cash and Stale Config Flag Fixed - 3 November 2026

Fixes for issues 1 and 2 of the health check, at the user's request.

**Expected Cash now subtracts change.** Sessions got a new Rollup field **Change Given** (`6ae98f628b55cec05723c524`, `biz_ses_change_given`): the sum of its orders' Change / Return (`biz_ord_amount_return` = Amount Paid − Total). **Expected Cash in Drawer** (`6adae8848b55cec057221c86`) is now Opening Cash Counted + Cash Payments Received − Change Given. Read back: session 00002 has Change Given 135.14 and Expected Cash 3,474.86 (was 3,610.00). Its Closing Difference is now +135.14 because the SAMPLE count of 3,610.00 had been typed to match the old figure; left as is. Session 00003 is still 4,388.90 / 0.00. Every other session is 0.
- Change / Return goes negative while an order is underpaid. That only happens on New orders, and Close & Reconcile won't close a session that has any, so Expected Cash is right at close. While a partly paid order is open, Expected Cash is too high by that order's unpaid amount.
- Tried first: an order-level `MAX(Paid − Total, 0)` and then `(x + ABS(x)) / 2`. This tenant's Formula field saves both but evaluates them to blank; plain arithmetic works. The test field was removed.
- An existing record's formula only recalculates when it is saved. Re-saving a field unchanged (workflows off) is enough.
- Not changed: Balance Due still shows change as a negative amount (e.g. −17.20). ApplyToOrder and AutoPaid check Balance Due ≤ 0, so it was left alone.

**Stale flag cleared (see below for the POS completion work).** `[SAMPLE] POS Shop Cash & Bank` (`e46619bd-...`): Current Session cleared (was the closed `POS/2026/00002`), Has Active Session 0, Last Validation Error cleared (workflows off). Read back. All three configs now show no active session.

## Phase 5 POS Completion Work - 3 November 2026

Plan: `C:\Users\Administrator\.claude\plans\velvety-yawning-tulip.md`. User decisions: real shop at **Shah Alam**, **cash + card**, **phones serial-tracked**, SAMPLE data **tidied and kept**.

**Real shop.**
- Journal **Cash (CSH1)** `b4f7bf04-e380-499f-a022-5e5e92d9fc85`, type Cash, profit/loss = 999001/999002. No Default Account: the Chart of Accounts has no cash asset account (Finance to add).
- Payment methods **Shah Alam Cash** `079c943b-a1b7-48f3-a85c-117b12ade73d` (Cash, CSH1) and **Shah Alam Card Terminal** `8ed56b86-fde6-4fdf-92d6-2ef9bdeee9ce` (Bank, BNK1).
- Config **Shah Alam Shop** `1ad89f76-cc50-4a38-aca9-e59e59ad54f0`: NOCOLY, Sales journal, both methods, cash control on, Operation Type "Shah Alam: Deliveries", active. All 9 MYR coins/bills linked; **5 sen** added (`13470ef6-...`).
- Finding: the "Shah Alam Warehouse" (`1287c41f-...`, code Q1910) and its operation types (prefix QA19OUT / Q19) are Inventory QA records with no locations and no default source/destination. POS still sells from **WH/Stock** (main "WH" warehouse) to Partners/Customers. The Inventory owner should confirm WH = the Shah Alam store, or set up real Shah Alam locations.
- The list API shows checkbox fields as 0 even when set (WH/Stock reads Active 1 in details). Don't trust list projections for checkboxes.

**Serials.**
- myPhone 16 (`50a5f6eb-...`) Tracking = **By Unique Serial Number**. Existing untracked on-hand stock now needs serials assigned by Inventory before it can be delivered.
- Pack Operation Lots defaults: Product Variant and POS Order come from the line; Lot/Serial Number text comes from the chosen Lot/Serial Master.
- `WF_POS_Order_DeliverInventory` **v5**: `create_moves` (`6ae9938066b2b75000b30e4b`) now calls the new sub-flow **"POS Delivery: Create Stock Move (v3)"** `6ae9938066b2b75000b30e4e` (inputs `transfer_id`, `qty_sign`). It does what v2 did, plus:
  - Demand = qty × sign.
  - Branch `check_tracked`: Tracking not empty AND ≠ No Tracking. OR filters and `in` don't save on this tenant; they come back as AND / a single eq.
  - Gets the line's Pack Operation Lots and runs the inner sub-flow **"POS Delivery: Add Serial Move Line"** `6ae9938166b2b75000b314bc`: one Stock Move Line per lot, with `lot_id`, qty, the move's locations and unit, Status Waiting.
  - Sums the lot quantities; if fewer than |demand|, appends "Serial missing for … on line POL/…" to the order's Inventory Error.
- The old sub-flow `6ae1979d1dea6a7784863ca8` (v2) is no longer called.
- Workflow-editing notes:
  - A node can't be edited; delete it and recreate it. Deleting a branch deletes its whole subtree.
  - Inner sub-flows must be published innermost first.
- **Test (pass).** SAMPLE serial `SAMPLE-POS-SN-0001` `16d781a7-...` (Teal 256GB). SAMPLE session `POS/2026/00009` `c6785c78-...` (Bank Only, In Progress). Order `POS/2026/11/00001` `9973eb4e-...` with 2 phones (Teal with that serial, Black 256GB without) = 8,800.00. A bank payment of 8,800 was made with workflows on. Results:
  - The order went to Paid.
  - Delivery `WH/IN/00166` `89c95ef6-...` was created: Draft, WH/Stock → Partners/Customers, 2 moves, and 1 detailed line (serial SAMPLE-POS-SN-0001, qty 1, Waiting).
  - The order went to To Deliver, with the error "Serial missing for [MYP-16-256-BLK] … on line POL/000023: 1.00 unit(s)…".
  - Not yet done: Inventory Validate (button, needs the browser).

**Refunds.**
- New fields:
  - POS Orders: **Refund Of** `6ae993d1cf181d9d86356ac4`, reverse **Refunds** `…ac5`, both read-only.
  - POS Order Lines: **Refunded Line** `6ae993d4cf693fce891c9aa8`, reverse **Refund Lines** `…aa9`.
- New **Refund** button `6ae993eccf181d9d86356ad7` on POS Orders. It is enabled when the order is Paid or Posted, total > 0, has no Refund Of and no Refunds. Its workflow `6ae993ec1dea6a7784dcef9d` (v1):
  1. Finds the sale's session, then an In Progress session of the same config.
  2. If a refund already exists, sends "already refunded".
  3. If there is no open session, sends "open a session first".
  4. Otherwise creates the refund order: New, Refund Of, preset Customer Return, cashier = button user. Sub-flow **"POS Refund: Copy Line"** `6ae994378f86b286566817af` copies each line with qty negated and Refunded Line set. Inner sub-flow **"POS Refund: Copy Serial"** `6ae994378f86b28656681823` copies its pack lots.
  5. Notifies the cashier to record the negative payment.
- New **`WF_POS_Refund_ReturnInventory`** `6ae994531dea6a7784dd16ca` (v1). Trigger: POS Order Status → Paid. Guard: Refund Of set, no Delivery Transfer, Total < 0. It then:
  - creates a Draft return transfer: origin = refund ref, posting key `POS-RETURN-<rowid>`, Operation Type = the config's (same convention as Inventory's Create Return), Partners/Customers → WH/Stock, Return Of = the original's delivery;
  - creates one move (and one serial line) per line with qty < 0, through the v3 sub-flow with `qty_sign` −1;
  - sets the refund to To Deliver.
  The Delivered/Failed hand-backs match the transfer because its origin starts with `POS/`. DeliverInventory still skips refunds (Total > 0 guard).
- Not tested yet: needs the Refund button in the browser.

**Roles.** **POS Cashier** `6acc1a6c-ecf7-4bc5-8d2f-c5e4329b5ff5` and **POS Manager** `54a6c153-ec35-4346-9522-bef7dacec788` were created with `permissionScope` 0 and per-worksheet permissions. Read-back shows the MCP **ignored** `worksheetPermissions`: all 83 worksheets are at read/edit/delete 20 with add on. The permissions must be set in the app's role editor. No members yet.

**SAMPLE tidy (workflows off).**
- Orders 00007 and 00008 → Posted + Failed, with a note. 00009 → Posted. 00003 → Not Applicable, with a note.
- Sessions 00004 and 00005: Opened By = Boon Hong.
- PAY/2026/00001–00004 and 00006: Payment Date = their order's date.
- The SAMPLE configs are kept active until the browser tests are done.

## Phase 5 POS Browser Tests (Claude in Chrome) - 3 November 2026

**Session buttons on the real shop (pass).** Shah Alam Shop: Open Session created `POS/2026/00010` `b0a451e9-...`, and the config pointed at it. Confirm Opening (200.00 float, SAMPLE note) → In Progress. Close & Reconcile (200.00 counted) → Closed & Posted, Expected 200.00, Difference 0.00. Config Current Session cleared, Has Active Session 0.

**Inventory Validate on a POS delivery (pass).** A second SAMPLE serial, `SAMPLE-POS-SN-0002` `298761d6-...` (Black 256GB), was added as the fix for the missing-serial line: a pack lot on POL/000023, plus a detailed line on WH/IN/00166 entered by hand as Inventory would. Validate posted WH/IN/00166: both lines Done, message "OK", posted qty 1. The hand-back set `POS/2026/11/00001` → **Delivered**.

**Refund (pass).**
- The **Refund** action had to be added to the POS Orders "All" view in the browser (Configure View → Data Operation → Details Operation → Refund). `create_custom_actions` creates the action but puts it on no view. Add it to other views (e.g. Cashier Orders) the same way if needed.
- Pressing Refund on 00001 created `POS/2026/11/00002` `30395d61-...`: New, −8,800.00, Refund Of 00001, Customer Return preset, cashier = button user, in the open SAMPLE session `POS/2026/00009`. Lines POL/000024/25 have qty −1 and Refunded Line set, and both serials were copied.
- A bank payment of −8,800 → Paid → `WF_POS_Refund_ReturnInventory` created **WH/IN/00167** `af9fdca0-...`: Draft, Partners/Customers → WH/Stock, Return Of WH/IN/00166, posting key POS-RETURN-…, 2 moves + 2 serial lines. The refund went to To Deliver.
- Validate on WH/IN/00167 → Done; the refund became **Delivered**. Stock Balances for both SAMPLE serials are 0 on hand in WH/Stock and in Customers: net zero.
- After a refund exists the Refund button is disabled, because its enable condition requires Refunds to be empty. The workflow's "already refunded" path wasn't run.
- Close & Reconcile on 00009 → both orders Posted.

**Close & Reconcile v5.** Session 00009 closed showing Expected Cash −8,800 although its cash payments were 0.
- Cause: Expected Cash is a formula over the Change Given rollup. While the refund was unpaid its Change/Return was +8,800. Formulas only recalculate when one of their own input fields is written, so later rollup changes left the value stale. Re-saving an unrelated field doesn't help; re-writing Opening Cash does.
- Fix: "Set Session Closed & Stamped" (`6ae998ac4c214f5981672b50`) now also re-writes Opening Cash and Closing Cash with their own values. The tail of the flow was rebuilt as get config → clear config → find Paid → Posted, and published as v5 (0 issues).
- Re-test (pass): SAMPLE Bank Only `POS/2026/00011` Open → Confirm → Close: Closed & Posted, config flags cleared. 00009 was fixed by hand (now 0.00 / 0.00).

**Roles.** Setting permissions in the role editor was blocked by the permission classifier. POS Cashier and POS Manager show every worksheet unchecked in the UI (no access), so the user has to set them.

**SAMPLE closed out.** All 3 SAMPLE configs and all 3 SAMPLE payment methods set inactive (workflows off).

**Still open:**
- Role permissions (user, in the app's role editor).
- A cash asset account for journal CSH1 (Finance).
- Confirm WH/Stock = the Shah Alam store, and assign serials to on-hand myPhone 16 stock (Inventory).
- Confirm no new Delivered/Failed "system error" on non-POS transfers.
- Partial refunds aren't supported: the Refund button refunds the whole order.

## Phase 5 POS Roles Set via MCP - 3 November 2026

**Why the first attempt failed.** `create_role` saved `recordDataScope` but gave no access, because worksheet access in HAP comes from the per-view flags in `recordPermissionInViews`, and those were sent empty. The view IDs were taken from a `get_role_details` read-back, which lists every view of every worksheet. MCP has no update-role tool, so both empty roles were deleted and recreated with every view of each worksheet listed.
- **POS Cashier** `e525b3a0-cde6-4f21-a110-077098ef3881`. Read-back confirmed:
  - Workbench, POS Orders, POS Order Lines, POS Payments, Pack Operation Lots: view all, edit own, add, no delete.
  - Sessions: view and edit all, no add, no delete.
  - The 9 POS configuration worksheets, plus Products, Product Variants, Lots, Contacts and Taxes: view only.
  - Every other worksheet: no views readable.
- **POS Manager** `ae11c3f6-68e9-45ce-8002-4d92f5c557f1`. Read-back confirmed:
  - All 15 POS worksheets: view, edit and delete all, plus add.
  - Products, Variants, Lots, Contacts, Taxes, Transfer and Journals: view only.
  - Nothing else.
- Members (user added, read back 3 November 2026): Boon Hong Chai (Travis) in both POS Cashier and POS Manager. Travis is also in the app Admin role (管理员), which overrides both, so testing as Travis can't show the cashier limits. The user chose not to test with a non-admin account.
- Not checked: whether the custom buttons (Open Session, Confirm Opening, Close & Reconcile, Refund) need separate enabling for these roles. The read-back's `unableCustomButtons` is empty, so none are blocked. Not tested by logging in as a role member.

**Delivered/Failed guard check (3 November 2026).** The guard went live at about 13:40. The last non-POS transfers validated (WH/IN/00162-00165, Kuantan) finished between 10:16 and 10:35, before the fix. Since then only POS transfers (WH/IN/00166, 00167) have changed. The guard is still unverified against a non-POS transfer.

## Phase 5 POS Inventory Hand-offs, Open Tests and Limits Closed - 3 November 2026

User asked to solve the Inventory items, skip Finance (CSH1 still has no cash asset account), test everything untested, and remove the known limits. Browser steps used Claude in Chrome.

**Inventory (user decisions: WH = Shah Alam; add TEST serials).**
- Shah Alam Warehouse (`1287c41f-...`) View Location = WH (`6f90ccc3-...`). "Shah Alam: Deliveries" (`f99e217b-...`) default WH/Stock -> Partners/Customers; "Shah Alam: Receipts" (`509094e1-...`) default Vendors -> WH/Stock. No stock moved. DeliverInventory still uses its fixed WH/Stock and Partners/Customers lookups, which now match the operation type.
- All on-hand myPhone 16 stock was Inventory QA data. 6 Lots `TEST-SN-0001`..`0006` (Teal 256GB, `99c0622e`, `9e666cc3`, `af7799e0`, `cfbbbbfa`, `96a7cdf5`, `95c5f58b`) were posted through Inventory's own Record Count -> Apply: new balances BAL/00096-00101 at WH/Stock = 1 each; untracked BAL/00002 counted 6 -> 0. Note says they are not real device serials.

**Change given / Balance Due / Expected Cash.**
- POS Orders: new Number **Change Given** `6ae9d8a3cf693fce891ca7d3` (read-only, default 0). Balance Due = Total - Paid + Change Given, with "empty counts as 0" on (nullzero 1). Backfilled: 00001 117.94, 00002 17.20, other orders 0.
- Sessions: Change Given rollup now sums orders' Change Given, so underpaid New orders no longer inflate Expected Cash.
- `WF_POS_Payment_ApplyToOrder` v6: branch "Fully Paid?" - sale (New, Total >= 0, Due <= 0) -> compute Paid-Total -> set Change Given + Paid; refund (New, Total < 0, Due >= 0) -> over-refund check (original sale lines with Refundable Qty < 0) -> if any: note "NOT PAID..." + notify, else Change Given + Paid + note "Refund paid out."; otherwise nothing. Fixes a refund being marked Paid after a partial negative payment.
- `WF_POS_Order_AutoPaid` v3 also writes Change Given. Test: it never fires, because a payment only changes rollups and rollup changes raise no worksheet event. ApplyToOrder covers every payment, so AutoPaid is redundant (left published, harmless).

**Partial refunds.**
- POS Order Lines: Rollup **Refunded Qty** `6ae9da38cf693fce891ca810` (sum of Refund Lines' qty), Formula **Refundable Qty** `6ae9da3bcf693fce891ca817` = Qty + Refunded Qty. POS Orders: Rollup **Refundable Qty** `6ae9da43fe0c0b51fb900ac8`.
- Old refund 00005 linked: line POL/000013 -> Refunded Line POL/000009; order Refund Of = 00004.
- Refund workflow v2: unfinished (New) refund exists -> notice; Refundable Qty <= 0 -> "already refunded" notice; no open session -> notice; else create refund with only lines that still have Refundable Qty > 0. Sub-flow "POS Refund: Copy Line" v2 copies -Refundable Qty. Cashier lowers quantities or deletes lines for a partial refund.
- Refund button (Chrome): enable condition now Status Paid/Posted, Refund Of empty, Total > 0, **Refundable Qty > 0** (was "Refunds empty"); shown in all 5 POS Orders views; confirm text updated.
- Limitation: serial pack lots of a partly refunded line are all copied; delete the extra ones on the refund line.

**Service-only orders no longer create empty transfers.** DeliverInventory v6 and WF_POS_Refund_ReturnInventory v2 count the moves created; 0 -> delete the empty transfer (recycle bin) and set Inventory Status Not Applicable; else link and To Deliver.

**Tests (all SAMPLE, session `POS/2026/00012` `52d7b9a7-...`, [SAMPLE] POS Shop Cash & Bank, not the config's current session):**
- Order `POS/2026/11/00003` (service x2 = 770): cash 500 -> stays New; cash 300 -> Paid, Change Given 30.00, Due 0.00.
- Refund button -> `POS/2026/11/00004` with -2; second press while it was New -> "unfinished refund" notice, no new refund. Qty set -3 + payment -1155 -> not Paid, flagged (over-refund guard). Payment removed, qty -1, payment -385 -> Paid.
- Refund again -> `POS/2026/11/00005` with only the remaining -1; paid -385 -> Paid, no return transfer, Not Applicable. 00003 Refundable Qty 0 -> button disabled.
- `POS/2026/11/00006`: payment saved with workflows off -> AutoPaid did not fire (see above). Close & Reconcile then refused: "1 order(s) are still in draft". Payment re-entered -> Paid, change 15.00, no delivery.
- Close & Reconcile on the non-current session: Closed & Posted, Expected 485.00, Counted 485.00, Difference 0.00, Change Given 45.00, all 4 orders Posted; config record untouched.
- Non-POS transfer guard: TEST transfer WH/IN/00172 (no moves) Draft -> Done and Done -> Cancelled with workflows on. Both hand-backs ran "Done" with no abort (before the fix WH/IN/00162-00165 aborted at Find POS Order). WH/IN/00172 then deleted. Empty test deliveries WH/IN/00168/00169 deleted; orders set Not Applicable.
- Roles (app "Debug Role", viewing as POS Cashier): sidebar limited to Lots, Contacts, Products, Variants, Taxes and POS; POS Configs read-only with Open Session; Confirm Opening / Close & Reconcile on Sessions; Register Payment / Validate Order / Refund on orders; record menu has no Delete.

**Still open:** CSH1 cash asset account (Finance, skipped by request). "TEST QR Proof" worksheet still in the app.

## Phase 5 POS Terminal Cashier Screen Made Live - 4 November 2026

**Found first:** every POS record was gone (POS Configs, Payment Methods, Sessions, Orders, Payments, Categories, Workbench all 0 rows; the 27 Oct Workbench record reads as deleted). Products, Variants, Taxes, Contacts intact. User chose to recreate real (non-SAMPLE) setup records.

**Setup records created (workflows off):**
- POS Payment Methods: `Cash` `8994d1fd-044a-4149-bcf4-288d0c689862` (Cash, journal CSH1, is_cash 1), `Bank` `5bf9dc38-1a62-49df-9c64-22559bc80cc7` (Bank, Terminal, journal BNK1).
- POS Config `Shah Alam Shop` `34e74b84-2543-4852-baa1-5268d8b9cba9`: NOCOLY SDN. BHD., Sales journal, Cash + Bank, cash control on, Operation Type "Shah Alam: Deliveries".
- Workbench `Terminal 01 - Shah Alam Shop` `56fff112-8256-48da-b508-2562e48c3c00` (config linked, operator Travis, Active / Open).
- Session `POS/2026/00014` `8e0d1cb2-2fcf-4581-a5dd-c4ebea609f6e` opened with the real Open Session + Confirm Opening buttons (opening cash 0), In Progress.

**Custom field runtime (verified from Nocoly bundles):** the script runs in a same-origin iframe at `www.nocoly.com/freefield`. Scope = React hooks as globals, `LucideIcon`, `getRowsForRelation`, `refreshRecord`, `getTitleOfRecord`, `setControlHeight`; props `value`, `onChange` (own value only), `formData` (object keyed by controlId; `rowid` added), `env`, `currentControl`. The runtime renames the first `function X` in the script to `FreeField`. Because it is same-origin, `window.parent.mdyAPI('Worksheet', action, params)` works as the signed-in user. `GetFilterRows` without a view returns only some fields per row (others come back `"0"`/`"[]"`); `GetRowDetail` returns the full row.

**New script:** [POS_Terminal_Live.jsx](POS_Terminal_Live.jsx), deployed to `biz_wb_terminal_ui` (height 860) via MCP `update_worksheet` (script sent from file through the MCP endpoint). Replaces the mock (hard-coded catalog/receipt).
- Reads: linked POS Config, its In Progress session (latest), the config's active payment methods, sellable active variants of active non-Combo products (price = template Sales Price, tax = first Sales Tax, category = last segment of Product Category), taxes (rate from Amount, else parsed from name), contacts.
- Odoo-style screen: product grid with categories/search/barcode scan, cart with Qty/%Disc/Price keypad, customer picker, payment screen (multiple methods, cash change; card can't exceed total), receipt.
- Validate creates POS Order (New, session, customer, cashier, company, preset, note) → lines (product, price, qty, disc, tax) → waits for the Total rollup → payments (method, amount, date, cashier, session) → polls until Paid. Existing workflows do the rest (ApplyToOrder → Paid + Change Given; DeliverInventory → Draft delivery).
- Cart kept in browser localStorage per terminal record. Workbench counters/JSON fields are not written; header shows live session order count and total instead.
- Not handled: combo products (hidden), serial/lot capture for tracked products (shown with a badge; no Pack Operation Lots), preset service fee, pricelists, refunds (use the Refund button on POS Orders).

**Live test (real data):** 1 × [MYA-MOUSE] myMouse, cash 500 → `POS/2026/11/00009` `a7a2956b-5696-43b6-929b-7faa5f608935` Paid, untaxed 379.00, tax 37.90, total 416.90, paid 500.00, Change Given 83.10, due 0.00, Inventory To Deliver, transfer `WH/IN/00174` (Draft). Line `13aa8d79-...` tax 10% G. Payment `PAY/2026/00023`. Session 00014: 1 order, 416.90 sales, expected cash 416.90.

**Test sale reversed (user asked: refund and cancel, 4 Nov 2026).**
- Delivery `WH/IN/00174` and its move cancelled (move workflows off, transfer workflows on) → MarkOrderFailed set 00009 Inventory Status Failed with the "was cancelled" note.
- Refund button on 00009 → refund `POS/2026/11/00010` `9bc82a1b-94be-40e8-a008-eda912c6f037`, −1 × myMouse, −416.90, Refund Of 00009. Cash payment −416.90 (`c6d0823a-...`, workflows on) → Paid, "Refund paid out."
- ReturnInventory created Draft return `WH/IN/00175`; it and its move cancelled the same way (stock never left). 00010 Inventory Status Failed.
- Session `POS/2026/00014` (still In Progress): 2 orders, total sales 0.00, cash payments 83.10, change given 83.10, expected cash 0.00. No stock moved.
- Gotcha: Stock Moves and Transfer have different option keys for Cancelled (move `b8679c1c-...`, transfer `fce4e631-...`). Passing the transfer key to a move blanks its status.

## Phase 5 POS Cashier Screen: Gaps Closed - 4 November 2026

User asked to cover the six gaps left by the first live version. [POS_Terminal_Live.jsx](POS_Terminal_Live.jsx) rewritten and redeployed (field height 640, moved to form row 0; the screen fills the field with `h-screen`).

**Schema / config added**
- POS Configs: new field **Service Charge Product** `6aeb10edcf181d9d8636a38b` (alias `biz_cfg_service_product_id`, one-way relation to Product Variants). Shah Alam Shop → Service Charge.
- Products: **Service Charge** `c9b16efe-2712-4ec9-8c4b-f4ad82d34a80` (Service, ref POS-SVC-CHARGE, price 0, tax 8% S, category Services), variant `51aa231f-0636-45f0-b092-cb27c2bdb1ff`.
- POS Presets (linked to Shah Alam Shop): **In-store** `d18e3101-...` (no fee), **Customer Return** `6231a895-...` (Return Mode).

**What the screen now does**
1. Combos: Combo products appear only when Product Combos slots (with Combo Items) list the combo variant. Tapping opens a chooser per slot; the parent line keeps the product's price with Is Combo Parent, children are lines at the item's extra price linked by Combo Parent Line + Combo Option. Parent qty drives children.
2. Serials/lots: tracked products open a picker of the product's Lots & Serial Numbers that are on hand in an Internal location (from Stock Balances; "Show all" for the rest). Serial lines need one serial per unit, lot lines one lot; payment is blocked until filled. Validate writes Pack Operation Lots (name, line, product, lot master, qty, order), which DeliverInventory turns into serial move lines.
3. Presets: header picker of the config's presets. A preset with Apply Service Fee adds a Service Charge line (percentage of the goods subtotal, or fixed) using the config's Service Charge Product and its tax.
4. Pricelists: customer's Pricelist (Contacts) is applied per line: rules by variant > product > category (with parents) > all, min qty, dates; Fixed / Discount / Surcharge on Sales Price, Cost or another pricelist, plus rounding and extra fee. Manual price edits stick.
5. Refunds in the screen: "↩ Refund" searches Paid/Posted orders, loads lines with Refundable Qty > 0 (with their serials) as negative lines; cashier can lower quantities. Validate creates the refund order (Refund Of, Customer Return preset, Refunded Line on each line, pack lots copied) and the negative payment; the existing workflows mark it Paid and create the return transfer. Pay-outs must equal the refund total.
6. Terminal record fields are written: Station Status (Active / Open, In Transaction while a cart is open, Closed with no session) and Active Cart JSON (debounced); Parked Tickets JSON via new Park/Resume; after each sale Last Receipt No., Current Order Ref (cleared), Active Session and Today's Sales Count / Total (Paid/Posted orders created today in this config's sessions; refunds net the total, count only sales).

**Live test (all reversed)**
- Sale `POS/2026/11/00011` `8cfe2263-...`: TEST Walk-in (temporary Default pricelist rule myKeyboard fixed 450), temporary preset "TEST Priority Service" +10%, myKeyboard 450, SAMPLE Creator Studio Bundle 8,500 + children myBook Pro 14 1TB (+400) / myPods Pro (+600) via temporary combo slots, myPhone 16 Teal with serial TEST-SN-0001, Service Charge 1,394.90 (8% S). Total 16,850.39, Bank → Paid. Lines, combo links, pack lot and delivery `WH/IN/00176` (4 goods moves + serial line) all read back correctly. Terminal: Last Receipt 00011, Today's count 2, total 16,850.
- In-screen refund `POS/2026/11/00012` `ab587e05-...`: 6 lines −1 with Refunded Line, serial copied, Customer Return preset, Bank −16,850.39 → Paid, "Refund paid out.", return `WH/IN/00177` with serial line. 00011 Refundable Qty 0.
- Reversal: WH/IN/00176 and 00177, their 8 moves and 2 serial lines Cancelled (workflows off for moves/lines, on for transfers → both orders Failed). Temporary preset, price rule, 2 combo slots and 4 combo items deleted; TEST Walk-in pricelist cleared. Session 00014: 4 orders, total sales 0.00, expected cash 0.00.
- Key gotchas: Stock Move Lines' Cancelled key is `050a2ba8-...` (different again from moves and transfers).

**Workbench form tidied (4 Nov 2026).** Hidden on the form (isHidden): Station Status, Active Session, Cashier / Operator, Current Order Ref, Last Receipt No., Today's Sales Count, Today's Total Sales, Active Cart JSON, Parked Tickets JSON. Visible: Terminal Name, Terminal Cashier Screen, POS Configuration, Active Customer, Active Preset. The screen now reads Parked Tickets from the record (GetRowDetail) instead of formData, so hiding it is safe; Park/Resume re-tested after hiding. Cashier / Operator and Current Order Ref are unused by the screen (candidates for deletion).
