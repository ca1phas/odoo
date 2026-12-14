# 26 · Analytic Accounting — requirements, build and tests

| | |
|---|---|
| Odoo models | `account.analytic.account` · `account.analytic.line` (+ the fields `account` adds to the line) |
| Odoo menus | Accounting › Configuration › Analytic Accounting › **Analytic Accounts** · Accounting › Reporting › **Analytic Items** (19.0 `analytic/views/analytic_account_views.xml:133`, `analytic_line_views.xml:47`) |
| Reference | **[19.0]** the source only: `addons/analytic/models/analytic_account.py`, `analytic_line.py`, `analytic_plan.py`, `analytic/data/analytic_data.xml`, `addons/account/models/account_analytic_line.py`. The tenant never had analytic accounting on and is gone, so **there is no tenant extract** |
| Why now | The bundle `bana` of the plan, needed by Phase 6 (Project, Timesheet). Close-out decision 6 had left the four unbuilt bundles for later; **owner, 14 Dec 2026: build Analytic Accounting now, for Phase 6** (`DECISIONS.md`) |
| Status | **Built and tested through the API on 14 Dec 2026** — 8 tests, all pass. **Not UI-verified**: no browser was used |
| Live | App **EMS** `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, new menu section **Analytic Accounting** `6b20092baf1ecb19308246c9`, appended at the foot of the menu (placement is the owner's) |
| Built by | Claude, through the Nocoly MCP and hap-cli 0.9.24, 14 Dec 2026, 23:15–23:25 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| `account.analytic.account` | `analytic_account.py:12` | Name (required), Reference (`code`), Plan (`plan_id`, **required**), Customer (`partner_id`), Active (default on), Company, and the computed **Debit, Credit, Balance** |
| Debit / Credit / Balance | `_compute_debit_credit_balance`, `:163` | Credit = the sum of the account's **positive** line amounts; Debit = minus the sum of its **negative** ones; Balance = Credit − Debit |
| Display name | `_compute_display_name`, `:103` | `[Reference] Name - Customer` |
| `account.analytic.line` | `analytic_line.py:164` | Description (required), Date (required, default today), Amount (required, default 0), Quantity (`unit_amount`), Unit, Partner, User (default the current user), Company, Category (`other`); ordered newest first |
| `account` adds | `account/models/account_analytic_line.py:12-49` | Product, **Financial Account** (`general_account_id`), Financial Journal, Journal Item, Ref., and the categories *Customer Invoice* and *Vendor Bill* |
| Plans | `analytic_plan.py`, `analytic_data.xml` | A tree of plans; Odoo ships **Projects** (`analytic_plan_projects`), **Departments** and **Internal**, and two accounts on Internal (*Time Off*, *Operating Costs*) |
| Menus and lists | `analytic_account_views.xml:47-64`, `:119-138` · `analytic_line_views.xml:4-23` | Accounts: Name, Reference, Customer, Plan, Balance, opening on **active** accounts (`search_default_active`). Analytic Items: Date, Description, Analytic Account, Quantity, Unit, Partner, Amount |

## 2 · Fields

### Analytic Accounts — `6b200945a62994a5e39a40f3` (`account_analytic_account`)

| Field | Odoo | Type | Id | Notes |
|---|---|---|---|---|
| *Analytic Account | `name` | Text, title | `6b200946050e3b2a11d0d2c2` | placeholder *e.g. Project XYZ*, as Odoo |
| Reference | `code` | Text | `6b200946050e3b2a11d0d2c3` | |
| Customer | `partner_id` | Relation → Contacts, one-way | `6b200946050e3b2a11d0d2c4` | |
| *Plan | `plan_id` | Dropdown | `6b200946050e3b2a11d0d2c6` | Projects `af2dddbb-64af-4e84-80b4-1b2463680986` (form default) · Departments `aa5305b2-b2b3-4b52-8a77-3832da6e6de1` · Internal `783bb498-9a5d-4b5e-ac64-3575b0c8e0df` |
| Active | `active` | Checkbox | `6b200946050e3b2a11d0d2c7` | form default ticked |
| Debit · Credit · Balance | `debit` · `credit` · `balance` | Roll-ups Σ, read-only | `6b200965050e3b2a11d0d2e4` · `…2e5` · `…2e6` | over the lines' hidden *Debit part*, *Credit part* and Amount |
| Analytic Lines | `line_ids` | Relation, the reverse of the lines' Analytic Account | `6b20095da62994a5e39a410a` | |

### Analytic Lines — `6b20095c6833155b66a63998` (`account_analytic_line`)

| Field | Odoo | Type | Id | Form default |
|---|---|---|---|---|
| *Description | `name` | Text, title | `6b20095da62994a5e39a4107` | |
| *Date | `date` | Date | `6b20095da62994a5e39a4108` | today |
| *Analytic Account | `account_id` | Relation → Analytic Accounts, two-way | `6b20095da62994a5e39a4109` | |
| *Amount | `amount` | Currency (MYR, 2) | `6b20095da62994a5e39a410b` | 0 |
| Quantity | `unit_amount` | Number | `6b20095da62994a5e39a410c` | 0 |
| Unit | `product_uom_id` | Relation → Units & Packagings, one-way | `6b20095da62994a5e39a410d` | |
| Partner | `partner_id` | Relation → Contacts, one-way | `6b20095da62994a5e39a410f` | |
| User | `user_id` | Member | `6b20095da62994a5e39a4111` | the current user |
| Product | `product_id` | Relation → Product Variants, one-way | `6b20095da62994a5e39a4112` | |
| Financial Account | `general_account_id` | Relation → Chart of Accounts, one-way | `6b20095da62994a5e39a4114` | |
| Category | `category` | Dropdown | `6b20095da62994a5e39a4116` | Other `437a6e51-948a-4215-9013-91a741131716` (default) · Customer Invoice `5cb7661a-78be-43e1-a925-d52806b6b268` · Vendor Bill `8d766ac0-59f7-4cde-8419-0c494b86ad01` |
| Ref. | `ref` | Text | `6b20095da62994a5e39a4117` | |
| Debit part · Credit part | — | Formulas, hidden: `(|Amount| − Amount)/2` · `(|Amount| + Amount)/2` | `6b20095da62994a5e39a4118` · `…4119` | what the account's Debit and Credit add up |

**The Timesheet module (31) appends** Project, Task and Employee to this worksheet.

**Proof that nothing else moved:** the four existing worksheets the relations point at — Contacts (61 controls),
Units & Packagings (11), Product Variants (30), Chart of Accounts (22) — were read before and after, id by id with
`common.control_signature`: no control added, changed or removed. One-way relations leave their target alone.

## 3 · Automations

| Workflow | Id | Trigger | Does |
|---|---|---|---|
| **Analytic Lines: a line made without the form gets the form's defaults** | `6b200985a7d279fdd1bd9654` | a line made | each only where empty: Date today, Category Other, Amount 0, Quantity 0, User = who made it. Form defaults do not apply to a record made through the API or a workflow (24 › *Found while building*) |
| **Analytic Accounts: an account made without the form gets the form's defaults** | `6b20099837de72479dff5d89` | an account made | Plan Projects where empty; Active ticked if it is not |

Both published v1. No buttons, no rules.

## 4 · Views

| Worksheet | View | Id | Filter | Columns |
|---|---|---|---|---|
| Analytic Accounts | **Analytic Accounts** (first) | `6b20099d050e3b2a11d0d31d` | Active | Analytic Account · Reference · Customer · Plan · Balance, grouped by Plan, sorted Plan then name; quick filters Plan, Customer |
| | **Archived** | `6b20099d6833155b66a639be` | not Active | the same |
| | All | `6b200945a62994a5e39a40f7` | — | every field (made with the worksheet) |
| Analytic Lines | **Analytic Items** (first) | `6b2009a16833155b66a639c0` | — | Date · Description · Analytic Account · Quantity · Unit · Partner · Amount, newest first; quick filters Analytic Account, Date, Category |
| | All | `6b20095c6833155b66a6399c` | — | every field |

## 5 · Not built now

| What | Why |
|---|---|
| Analytic Plans as a worksheet (a tree, colours, applicability) | Not in the bundle's two worksheets; Plan is a dropdown of Odoo's three shipped plans |
| Odoo's two shipped accounts *Time Off* and *Operating Costs* | Seeding non-TEST data was not approved — the owner's (close-out) |
| Analytic distribution on invoice, bill, order and purchase lines, and the lines a posted invoice writes | Odoo writes analytic lines from `analytic_distribution` (a JSON of plan → account → %) when a journal item posts. That is an append on Invoice Lines, Order Lines and Purchase Order Lines and a change to Casimir's posting workflows — a phase of its own |
| Financial Journal, Journal Item, Company, Currency | follow from the item above; one company, one currency (MYR) |
| Archive / Unarchive buttons | Active is a visible checkbox on the form; an *Archived* view lists what is unticked |
| The display name `[Reference] Name - Customer` | the title is the name; Reference and Customer are columns |

## 6 · Differences from Odoo

1. **Plan is a dropdown**, not a relation to a plan worksheet: no sub-plans, no plan-specific columns on the lines.
2. **An account made through the API is always made active** (the defaults workflow ticks Active), so the API cannot
   make an archived account in one step; untick it afterwards.
3. **Debit and Credit go through two hidden formulas on the line**: a HAP roll-up's filter cannot be set through the
   MCP, and the formulas give the same sums as Odoo's two filtered sums.

## 7 · Tests — 14 Dec 2026, 23:22–23:24 app time, through the API

TEST account A `c0c7179e-4a14-4cd2-bcda-e3d9426f2fcf`, TEST account B `4e60b7b5-09d2-42b7-93e1-ed7a8f78368e`, three TEST
lines on A. Every result read back with `record get`; view counts with the pivot by view.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Account A made through the API with only a name and reference | Plan Projects, Active ticked | **Pass** |
| 2 | Line *no defaults* made with only a description and the account | Date today, Category Other, Amount 0, Quantity 0, User the maker | **Pass** — `79300fbe-d43a-4bb2-90e4-6edbc729d808` |
| 3 | Lines *cost* −150.50 (quantity 2) and *revenue* 400 | Debit part 150.50 / 0, Credit part 0 / 400; their own Quantity kept | **Pass** — `9470e489-679e-4584-87eb-a962ca41df7b`, `ab354c2d-f4a1-48df-9ec0-d69230c7acd1` |
| 4 | Account A's roll-ups | Debit 150.50, Credit 400.00, Balance 249.50 | **Pass** |
| 5 | The cost line changed to −200 | Debit 200.00, Balance 200.00 | **Pass** |
| 6 | Account B made Departments and Active, then unticked | the view *Analytic Accounts* counts 1 (A), *Archived* 1 (B) | **Pass** |
| 7 | Listings (record list) of both worksheets | every TEST record listed, the lines newest first | **Pass** — 3 lines, 2 accounts |
| 8 | The four related worksheets after the build | unchanged | **Pass** (§2) |

**8 pass · 0 fail.** Browser checks for the owner: the forms' layout, the Plan grouping of *Analytic Accounts*.

### Found while building

- **A roll-up over a reverse relation is made in a second call**: create the account worksheet, then the lines with a
  two-way relation (the server makes the reverse control on the accounts), then add the roll-ups on the accounts with
  `update_worksheet` naming the reverse control as `relationField`. The reverse control can be renamed in the same call.
- **The MCP accepts `cABS()` in a formula's expression** and stores it with the referenced controls' ids.
