# 25 · CRM — requirements, build and tests

| | |
|---|---|
| Odoo models | `crm.lead` · `crm.stage` · `crm.lost.reason` (+ `sale.order.opportunity_id` from `sale_crm`) |
| Odoo menus | CRM › Sales › **My Pipeline** (the kanban) · CRM › Configuration › Pipeline › Stages, Tags, Lost Reasons |
| Reference | **[19.0]** the source under `addons/crm/`, `addons/sale_crm/` · **[tenant]** `nocoly/reference/odoo-19.4/crm.*.md`, extracted from casimir.odoo.com (saas~19.4) before it closed. Each fact below says which |
| Status | **Phase 2 built and tested through the API on 14 Dec 2026** — on top of Teh Li Wei's September build, append-only; then the owner's decisions carried out the same evening (§8). 24 tests: 19 pass, 1 failed and was fixed, 3 fail and are the owner's (§2.3: **no listing shows a lead**, even with the title fixed; the new views not granted to the CRM roles), 1 not run. **Not UI-verified**: no browser was used. See §6 |
| Live | App **EMS** `6cb4d051-a33c-4bf9-b56f-5f47f0e85dc9`, menu section **CRM** `6aacb0cd5255d30a7632278a` |
| Built by | Teh Li Wei by hand, 18–29 Sep 2026 (hand-off 14 reviewed it); this run added §3 through the Nocoly MCP and hap-cli 0.9.24 |
| Date | 14 Dec 2026 |

---

## 0 · What was there — re-read live on 14 Dec 2026

Read with hap-cli (`worksheet fields --raw`, `view list`, `rules`, `custom-actions`, `workflow structure`, `app role
permissions`) and the Nocoly MCP (`get_app_info`, `get_record_list`), before anything was written. **Much more than
hand-off 14 saw** — Teh Li Wei kept building until 29 Sep 2026:

| Worksheet | Id | Records | What it holds |
|---|---|---:|---|
| **Leads** | `6aad111de43d174ab374fb5f` | **18** — both listings read 0; the pivot counts them (§2.3) | 23 business controls. Views *My Pipeline* (**kanban by Stage**), *Forecast* (kanban by Month), *All Opportunities* (table grouped by Stage), *Lost*. Buttons Won, Lost, Quotation, Schedule Activity, Restore, Apply Activity Plan and four stage buttons. 8 workflows, all published |
| Stages | `6aacb0f0805aef7032869597` | 4 | New 1 · Qualified 2 · Proposition 3 (folded) · Won 4 (Is Won) |
| Lost Reasons | `6aacb149e43d174ab374e721` | 3 | Not enough stock · We don't have people/skills · Too expensive — all active |
| Sales Teams | `6aad0f727d58b0f4493141c4` | 2 | *Test*, *Sales* |
| Campaigns | `6aad0f8f7d58b0f4493141ce` | 1 | *test campaign* (active — the listing reads it as inactive, §8) |
| Mediums | `6aad0f92e54d2a34fa4e5808` | 5 | Direct · Email · Phone · Social Media · Website — all active (the listing reads them as unticked, §8) |
| Sources | `6aad0f95bd43f55762c75833` | 8 | Google · Mass Mailing · Newsletter · Monster · Glassdoor · Craigslist · Survey · Referral |
| CRM Tags | `6aad0f99e43d174ab374fb05` | 1 | *testtest* |
| Recurring Plans | `6aacfa43e43d174ab374f862` | 0 | now under **Activities**, hidden from the menu |

**The menu has moved since 14**: CRM holds Leads and a *Configuration* group of Sales Teams, Campaigns, Mediums,
Sources, CRM Tags, Lost Reasons and Stages. Recurring Plans sits hidden in the Activities group.

### Leads, field by field (before this run)

`*` required. Permission: *hidden* = never on the form; *read-only*.

| Field | Alias | Type | Id | Note |
|---|---|---|---|---|
| *Opportunity | `name` | Text | `6aad111d7d58b0f449314221` | **not the title field** (§2.3) |
| *Stage | `stage_id` | Relation → Stages, dropdown | `6aad117ce54d2a34fa4e5841` | default *New*. Hidden and read-only, moved only by the stage buttons, until **21 Dec 2026: shown and editable** (Odoo's clickable status bar), read-only on a lost opportunity (rule *Stage is fixed on a lost opportunity* `6b2893bf3c113f17705e6c22`) — a stage with no button could not be reached (TEST-RUN-2026-12.md, F16) |
| Stage Name | — | Lookup of the stage's name | `6ab34d17e54d2a34faaaa6bd` | hidden — and **the worksheet's title field** (§2.3) |
| Expected Revenue | `expected_revenue` | Currency | `6aad111d7d58b0f449314222` | |
| Probability | — | Number 0–100 % | `6ab96d2f805aef703286531b` | default 0; written by the buttons |
| Contact | `partner_id` | Relation → Contacts | `6aad117a805aef703286ac4d` | |
| Salesperson | `user_id` | Member | `6aad111d7d58b0f449314226` | |
| Email · Phone | `email_from` · `phone` | | `…314224` · `…314225` | |
| Expected Closing | `date_deadline` | Date | `…314227` | |
| Tags | `tag_ids` | Relation → CRM Tags, multiple | `6aad117b805aef703286ac51` | |
| Priority | `priority` | Rating (stars) | `…314228` | |
| Lost Reason | `lost_reason_id` | Relation → Lost Reasons | `6ab1f6f3e43d174ab37546ac` | **hidden** |
| Orders | — | Relation → Orders, multiple, **one-way** | `6ab0cb5de43d174ab375368d` | hidden; its pair id `6ab0cb5de43d174ab375368e` names nothing on Orders |
| **Status** | `pipeline_status` | Single select Open · Won · Lost | `6aad111d7d58b0f44931422b` | **hidden**, default Open — the invented field (§2.1) |
| Closed On | `date_closed` | Date-time | `…31422c` | hidden |
| Active | `active` | Checkbox | `…31422d` | hidden, default ticked |
| Parent · Similar Leads | — | self-relation pair | `6ab37d04e43d174ab3cd8384` · `…8385` | a rule shows Similar Leads when it has records |
| Stage Days to Rot · Month | — | Lookup · Dropdown | `6ab33d4bbd43f55762240755` · `6ab607357d58b0f44955a488` | hidden; Month groups the *Forecast* board |
| Notes | — | Text, own tab | `6ab0a634e43d174ab37530b2` | Odoo: `description` |
| Campaign · Medium · Source · Sales Team · Referred By | `campaign_id` · `medium_id` · `source_id` · `team_id` · `referred` | | `6aad117bbd43f55762c75868` · `…7586c` · `6aad117b7d58b0f44931424d` · `6aad117cbd43f55762c75870` · `…31422a` | *Extra Info* tab |
| Activities · Activity Plan Launches | `activity_ids` | Relations | `6ab22c76e54d2a34fa4e9d11` · `6ab36256805aef7032e33443` | |

### Buttons and their workflows (before this run, all published)

| Button | Id | Enabled when | Its workflow writes |
|---|---|---|---|
| **Won** | `6aad1469e43d174ab374fba1` | Status is Open | Stage Won, Status Won, Active, Closed On now, Lost Reason cleared, Probability 100 — `6aad1469e606b26d26c89493` |
| **Lost** | `6aad1474bd43f55762c758ba` | Status is Open | asks for the Lost Reason, then Status Lost, Active off, Closed On now, Probability 0 — `6aad1474e606b26d26c894f7` |
| **Restore** | `6ab1f901805aef703286e9f3` | Status is Lost; **shown only in the *Lost* view** | Status Open, Closed On cleared, Active — `6ab1f901a2c872a5c137c663` |
| New · Qualified · Proposition · Won (group *Pipeline Stage*; this Won was **deleted on 26 Dec 2026**, the button *Won* above does it) | `6ab3443de54d2a34faaaa4e7` · `6ab347597d58b0f4498fd6d4` · `6ab3475a7d58b0f4498fd6d6` · `6ab3475bbd43f55762240a11` | Active, and the lead is in another stage | the Stage, Status (Open, or Won for Won), Active, Probability 10 / 40 / 70 / 100 — `6ab3443d789584ded34a0d34` · `6ab34759789584ded34a29af` · `6ab3475a789584ded34a29c3` · `6ab3475b789584ded34a29cf` |
| Quotation (**deleted on 26 Dec 2026**; *New Quotation* does it and links the lead) | `6ab0cbf4bd43f55762c78575` | always | none — it opens a new order **through the Contact's own orders**, so the order is **not linked to the lead** |
| Schedule Activity · Apply Activity Plan | `6ab11445bd43f55762c78e7a` · `6ab363de7d58b0f4498fdaf1` | always | a new activity / plan launch on the lead |

Plus *Lead Rotting Alert* `6ab33d95886e6e7c8b4d894e`: on a stage change, waits the stage's *Days to rot*, then
tells the salesperson if the lead has not moved. No other CRM workflow exists, and **none runs when Stage changes
some other way** (the API, an import, a dragged card).

### Roles

*Salesperson - Personal Pipeline* `b4a9fc59-9faf-49f3-a25a-3b2e690825bb`: Leads, Activities and Activity Plan
Launches — read and edit **own** records, add, no delete, no export; Orders the same; every CRM configuration
worksheet read-only. *Sales Manager* `9636bd81-0034-4b6e-8553-5bc210fe1756`: read and edit **every** record on
Leads, Orders and all CRM configuration, add, no delete, no export. **Neither has a member.**

### Hand-off 14's findings, re-checked

14's header counts 19 divergences; its tables list them as below (rows it marked *correct* left out).

| # | 14's finding | 14 Dec 2026 |
|---|---|---|
| 1 | Leads has no pipeline board | **Resolved** — *My Pipeline* is a kanban by Stage, and this run added *Pipeline* (§3.3) |
| 2 | Leads' **Status** is invented | **Stands.** Now hidden on the form; the seven button workflows keep it, and *My Pipeline*, *Lost* and every button's condition read it. §2.1 |
| 3 | Recurring Plans built for a feature Odoo has off | **Stands, softened** — moved under Activities and hidden from the menu; still empty, and nothing points at it |
| 4 | Campaigns lacks Stage (`utm.stage`) and Tags (`utm.tag`); the three UTM worksheets sit in CRM | **Stands** |
| 5 | Stages' Sales Teams parked at row 9999 | **Resolved** — row 1 |
| 6 | No roles position | **Partly resolved** — the two CRM roles above exist with deliberate settings; no members |
| 7 | Proposition is folded (Odoo: none folded) | **Stands** |
| 8 | Recurring Plans has no records (Odoo: 4) | Stands |
| 9 | Sales Teams: 2, one invented (Odoo: 7) | Stands |
| 10 | Sources: 8 (Odoo: 14) | Stands |
| 11 | CRM Tags holds *testtest* | Stands |
| 12 | *No duplicates* on five titles Odoo does not constrain | **4 of 5 stand** (Stages, Lost Reasons, Recurring Plans, Sales Teams); Leads' title no longer has it |
| 13 | Campaigns' uniqueness on the name, not the identifier | Stands |
| 14 | Recurring Plans' # Months has no ≥ 0 check | **Changed** — the control now carries a minimum of 0 |
| 15 | Leads lacks the *Extra Info* address and contact fields | Stands |
| 16 | Leads' Stage is required (Odoo: computed) | Stands — required, hidden, default New |
| 17 | Sales Teams' Email Alias is an Email aliased `alias_id` | Stands |
| 18 | Campaign Identifier visible and optional (Odoo: required, hidden, generated) | **Changed** — read-only and off the create form; still optional, and nothing fills it |
| 19 | CRM Tags' Color: no random default, not required | Stands |
| 20 | Stages' list: Stage Name editable | Stands |
| 21 | Lost Reasons: no Archived view | Stands |
| 22 | Menu: no *Pipeline* sub-group; UTM in CRM | **Partly changed** — Stages and Lost Reasons moved into Configuration; UTM still there |
| 23 | Sales Teams and Campaigns open on a table (Odoo: kanban) | Stands |
| 24 | No Archive / Unarchive buttons on the six worksheets with Active | Stands |

**Found since 14:** Won's Sequence is 4 where Odoo's is 70 (same order); Leads' hidden one-way *Orders*; the
*Quotation* button does not link its order to the lead; nothing runs on a stage change made outside the buttons;
*Restore* keeps the Lost Reason and shows only from the *Lost* view.

## 1 · What Odoo does

### 1.1 · Lead and opportunity

`crm.lead` holds both, split by `type` (`lead` / `opportunity`), default `opportunity` unless the user has
`crm.group_use_lead` **[19.0]** `crm_lead.py:123`. **The tenant had that group off** **[tenant]** `crm.lead.md`, so
its menu had no Leads entry and every record was an opportunity. A worksheet of opportunities only is faithful to
that configuration; `type` is not built, and turning leads on would need it, a *Convert to Opportunity* step and
the lead views.

### 1.2 · The pipeline

- The CRM app opens on **My Pipeline** (`crm.action_your_pipeline` → `crm_lead_action_pipeline`) — a **kanban
  grouped by `stage_id`** (`default_group_by`), with the search filter *My Pipeline* (`user_id = uid`) on by default,
  which a user can remove to see every opportunity **[19.0]** `crm_menu_views.xml:20-25`, `crm_lead_views.xml:1198-1209`, `:549`, `:992`.
- Archived opportunities (lost ones are archived) are not shown; a card shows the name, Expected Revenue, the
  customer, Tags, Priority, activities and the Salesperson; each column sums Expected Revenue **[19.0]** `:549-600`.
- Columns: every stage of the team plus unfolded stages; a folded stage collapses **[19.0]** `_read_group_stage_ids` `crm_lead.py:1055`.
- Other filters: *Won* (`won_status = won`), *Ongoing*, *Lost* (`won_status = lost` and archived) **[19.0]** `:1006-1010`.

### 1.3 · Stage, won and lost

- `won_status` is **computed**: Won when Probability is 100 and the stage is a won stage; Lost when archived with
  Probability 0; else Pending **[19.0]** `crm_lead.py:613`.
- **Moving to a won stage** forces Active, Probability 100 and the Closed Date; **leaving it** for another stage clears
  the Closed Date **[19.0]** `write`, `:829-860`.
- **Won** (`action_set_won_rainbowman`) unarchives and moves the opportunity to the won stage with Probability 100;
  shown unless already won or archived **[19.0]** `:1127`, form header `crm_lead_views.xml:9`.
- **Lost** opens a wizard: Lost Reason (**optional**) and a closing note; then archives with Probability 0 **[19.0]**
  `wizard/crm_lead_lost.py`, `crm_lead.py:1121`. Shown only while pending and active.
- **Restore** unarchives, **clears the Lost Reason** and resets Probability to the automatic one; shown only when lost
  **[19.0]** `action_restore` `:1112`, `action_unarchive` `:1101`.
- Stage is a clickable status bar in the form header, read-only once lost **[19.0]** `crm_lead_views.xml:18`.

### 1.4 · Stages and Lost Reasons

`crm.stage`: Stage Name (required), Sequence, Is Won Stage?, Days to rot, Requirements, Sales Teams (many2many),
Folded in Pipeline; ordered by sequence, name **[19.0]** `crm_stage.py:21-36`. Four on the tenant: New 1, Qualified 2,
Proposition 3, Won 70 (won), none folded, no unique name **[tenant]** `crm.stage.md`.
`crm.lost.reason`: Description (required), Active, a *Leads* count **[19.0]** `crm_lost_reason.py`; three on the
tenant, all active **[tenant]** `crm.lost.reason.md`.

### 1.5 · New Quotation (`sale_crm`)

- **New Quotation** on the opportunity form, hidden for a lost one (`probability == 0 and not active`) **[19.0]**
  `sale_crm/views/crm_lead_views.xml`.
- With no customer it first asks for one; otherwise it opens a **new quotation** with `opportunity_id` = this
  opportunity and the opportunity's customer, campaign, medium, source, tags, Sales Team and Salesperson, and
  `origin` (Source Document) = the opportunity's name **[19.0]** `sale_crm/models/crm_lead.py`
  `action_sale_quotations_new`, `_prepare_opportunity_quotation_context`.
- The order carries **Opportunity** (`opportunity_id`, many2one → `crm.lead`), in *Other Info › Tracking* after the
  Source Document **[19.0]** `sale_crm/models/sale_order.py`, `views/sale_order_views.xml:17` **[tenant]**
  `sale.order.md` › Other Info. The opportunity lists them as **Orders** (`order_ids`), with *Quotations* and
  *Orders* counts on its smart buttons.
- Confirming the order raises the opportunity's Expected Revenue to the order's untaxed amount if that is higher
  **[19.0]** `_update_revenues_from_so`.

## 2 · Decisions on the requirements

### 2.1 · The invented Status stays as it is

Status (Open · Won · Lost) is a typed copy of Odoo's computed `won_status`. Removing or changing it was not
approved. Every button and two views stand on it, so **this run keeps it in step** rather than around it: the new
workflow of §3.4 writes it when the Stage changes outside the buttons, as the buttons themselves do. What to do with
it is the owner's (`CLOSE-OUT-CRM-2026-12.md`).

### 2.2 · What is reused, what is added

Won, Lost and Restore exist with Odoo's labels, and *My Pipeline*, *All Opportunities* and *Lost* exist with Odoo's
names. **They are tested, not rebuilt** (§5). Added: the Opportunity link and New Quotation (Odoo's `sale_crm`),
an all-opportunities board, and the two rules of Odoo's `write`/`action_unarchive` the buttons do not cover.

### 2.3 · Leads cannot be listed — found while testing

> **Solved 23 Dec 2026.** Nothing is wrong with Leads. `GetFilterRows` without a `viewId` applies one of the
> worksheet's views and its grouping, and that answer is empty here. With the worksheet's own id as `viewId` it returns
> every lead (27 of 27). 42 other worksheets lose records the same way (`BUILDING.md` › *Listing records: name the
> view*). `common.all_rows` reads them all. No ticket is needed.

**Every listing of Leads returns no rows**: hap-cli's `record list`, the MCP's `get_record_list` and the web app's own
`GetFilterRows` call, with or without a view, even filtered on one record's id. Lost Reasons, read the same way,
lists its three. Yet the worksheet holds **22 leads** (`get_worksheet_settings` › `rowCount` 22; the pivot counts
them), reads each one by id, and filters them correctly in a pivot by view. So "Leads has 0 records" in
`LIVE-STATE.md` was the listing's answer, not the truth: **18 leads existed before this run** — 15 named *TEST MY - …*
(21–25 Sep 2026), *new test* (23 Sep), *test newly gen* (28 Sep) and **Nocoly SDN BHD** (17 Nov 2026) — 3 Won,
1 Lost, 14 Open.

**Cause not found.** The worksheet's **title field was the *Stage Name* lookup**
`6ab34d17e54d2a34faaaa6bd`, not *Opportunity* — so a lead was shown by its stage everywhere (the workflow runs are
titled "Won", "Proposition"; an order's Opportunity reads "Proposition"). *Lead Rotting Alert*'s runs of 23 Sep
were still titled by the opportunity's name, so the title moved after that. Whether the browser shows the boards and
tables empty is the first browser check (§6). **The title is back on Opportunity since the owner's decision 1, and the
listings still return nothing** — so the title was not the cause (§8).

## 3 · What this run built — 14 Dec 2026

All additions; no existing control, view, button, rule or workflow was changed. Each step was read back.

### 3.1 · The Opportunity link (Odoo `sale.order.opportunity_id` / `crm.lead.order_ids`)

| Where | Control | Id | Settings |
|---|---|---|---|
| **Orders** | **Opportunity** (`opportunity_id`) | `6b1ff60ce65be97d24838107` | Relation → Leads, one record, dropdown, two-way; row 10000 — placement is the owner's (Odoo: *Other Info › Tracking*, after Source Document) |
| **Leads** | **Orders** (reverse, no alias) | `6b1ff60ce65be97d24838108` | Relation → Orders, several records, made by the server as the reverse; shows Number, Expiration, Quotation/Order Date; row 9999 — placement is the owner's |

Made with the Nocoly MCP's `update_worksheet` (`addFields`, `bidirectional`), the route the Purchase run used for
Invoices and Transfer. **Proof**: Orders 82 → 83 controls (control version 178 → 179), Leads 31 → 32 (189 → 190),
compared id by id with `common.control_signature`: the only new controls are these two, nothing else changed. The
one difference the comparison shows is the old hidden *Orders* relation's snapshot of its target listing the new
Opportunity — the server describing Orders, not a change to that control. Read again at the end of the run: same.
`hap worksheet fields` reads the pair as `bidirectional: true`, each half naming the other. **No descriptions**: the
MCP's `addFields` takes none, and writing one is a control save of the worksheet — the owner's (close-out).

The old hidden one-way *Orders* `6ab0cb5de43d174ab375368d` on Leads is left as it was; it now shares its name with
the new reverse.

### 3.2 · New Quotation (Odoo `action_sale_quotations_new`)

| | Id | |
|---|---|---|
| Button **New Quotation** | `6b1ff6527b41a95eb722b976` | every view; enabled when **Active** is ticked **and Contact** is set; asks *"Make a new quotation for this opportunity?"* (Make Quotation / Cancel); toast *"The quotation is made. It is listed under Orders on this opportunity."*; description for users: *"Makes a new quotation for this opportunity's customer, linked to this opportunity. Set the Contact first."* |
| Its workflow **New Quotation** | `6b1ff65237de72479dfe634b` | published **v2** (22:16) |

The workflow: *Has it a customer?* → **Yes**: *Make the quotation* `6b1ff66d37de72479dfe6903` adds an order with
Customer = Contact, **Opportunity = this lead**, Salesperson, Sales Teams = Sales Team, Tags, Source Document = the
opportunity's name, owner = whoever pressed. Orders' own *Sales - An order made without the form gets what the form
fills* then gives it Status Quotation, the date, Tax Mode, Invoice Address, Payment Terms and the Shah Alam warehouse,
and *a pricelist for an order without one* its pricelist. → **No**: *Tell who asked* `6b1ff66d37de72479dfe6904`, a
notice: *"No quotation was made for <opportunity>: it has no customer. Set its Contact, then press New Quotation
again."* (reachable only through the API — the button is off without a Contact).

**Version 1 linked nothing** (test 11): the MCP stored the Opportunity as the trigger step's id
(`["6b1ff65237de72479dfe634c"]`), which names no lead and reads *Deleted*. Fixed in place with hap-cli `workflow node
save-action`, sending the step's 50 field writes as read back with only the Opportunity changed to the trigger's
**Record ID** (`nodeId` + `fieldValueId: rowid`, the form Purchase's *Create Bill* uses); compared after the save,
only that entry differed. Republished as v2.

### 3.3 · The Pipeline board

| View | Id | Type | Filter | Card | Quick filters | Sort |
|---|---|---|---|---|---|---|
| **Pipeline** | `6b1ff713e65be97d24838206` | kanban, a column per **Stage** in Sequence order, empty columns shown | **Active** is ticked (every open or won opportunity, whoever's) | Opportunity · Expected Revenue · Contact · Tags · Priority · Salesperson | Salesperson · Sales Team · Tags | Priority, highest first |

Odoo's *My Pipeline* is the same board with the *My Pipeline* filter on, which a user can take off; a HAP view's filter
cannot be taken off, so the existing *My Pipeline* stays the salesperson's board and *Pipeline* is the whole team's.
It filters on Active, not on the invented Status. Made with the MCP's `create_view`; the column order and sort set
with hap-cli `view update --edit-attrs sortCid,sortType,advancedSetting --edit-ad-keys navsorts` on this view only.
The four existing views read back unchanged. **It is last in the view list**, so *My Pipeline* is still the one
Leads opens on.

### 3.4 · A won stage wins the opportunity; leaving it reopens it (Odoo `write`, `crm_lead.py:829`)

`6b1ff6937550ca82e61dc1c1`, published v1. Trigger: a lead's **Stage** changes. *The new stage* (search Stages by
Record ID) → *Which way did it move?*:

| Path | When | Does |
|---|---|---|
| Into a won stage, not yet Won | the stage's *Is Won Stage?* ticked and Status is not Won | Status Won, Active, Probability 100, Closed On now, Lost Reason cleared |
| Out of a won stage, still Won | *Is Won Stage?* not ticked and Status is Won | Status Open, Closed On cleared |
| Neither | otherwise | nothing |

The buttons set Status themselves, so when they move the stage this workflow takes *Neither*; it acts when the
stage changes any other way (the API, an import, a dragged card if the board allows it). Writing Status keeps the
invented field in step with the stage; its definition is untouched.

### 3.5 · A restored opportunity drops its lost reason (Odoo `action_unarchive`, `crm_lead.py:1101`)

`6b1ff6f2406cffbe8aa4ee91`, published v1. Trigger: **Active** changes, and only when it is ticked and a Lost Reason
is set → *Clear the lost reason*. Covers *Restore*, which reactivates without clearing it.

### 3.6 · Ids, roles

All in `build/ids.json` (66 keys added under `CRM`, `Leads: …`, `Orders: Opportunity`, the roles and the TEST records;
none overwritten). **The new *Pipeline* view is not visible to either CRM role** — *Salesperson - Personal Pipeline*
and *Sales Manager* grant views one by one and read it as not allowed; the new controls and the button are allowed.
Role permissions were not approved, so it is the owner's.

## 4 · Not built, and differences from Odoo

| What | Why |
|---|---|
| `type` and the lead half (*Convert to Opportunity*, lead views) | `crm.group_use_lead` was off on the tenant (§1.1) |
| A customer made from the opportunity when there is none (Odoo's *New Quotation* wizard) | Leads has no company or address fields to make one from (14 #15); the button is off until Contact is set |
| UTM (Campaign, Medium, Source) on the quotation | Orders has none of them |
| *Quotations* / *Orders* counts and *Sum of Orders* on the lead | the lead's *Orders* table lists them; a filtered roll-up needs a control save of Leads |
| Expected Revenue raised by a confirmed order (`_update_revenues_from_so`) | not asked for; testing it means confirming a TEST order, which makes Inventory deliveries |
| Archived Sales Teams, Mediums and Campaigns left out of Leads' pickers | the pickers on Leads have no filter; adding one is a control save of Leads, and a picker filter can be proved only in the browser |
| The column sums of Expected Revenue | not a HAP board feature |

1. **Status is typed, not computed** — kept in step by the buttons and §3.4 (§2.1).
2. **Probability is fixed per button** (10 / 40 / 70 / 100) and **stays as it was when the stage moves outside the
   buttons** or on Restore; Odoo recomputes its automatic probability.
3. **New Quotation saves the quotation at once** and lists it under the lead's *Orders*; Odoo opens an unsaved form.
   So it asks for confirmation first.
4. **Lost asks for the Lost Reason as required**; Odoo's wizard lets it be empty and adds a closing note.
5. ~~A lead is shown by its stage~~ — fixed by decision 1 (§8): the title is Opportunity again.

## 5 · Tests — 14 Dec 2026, through the API

TEST records (all listed in `CLOSE-OUT-CRM-2026-12.md`): customer *TEST CRM 25 customer*; leads A *(pipeline and
quotation)*, B *(lost and restored)*, C *(stage moved outside the buttons)*, D *(no customer)*, made with hap-cli
`record create` (the form's defaults) and given Stage *New* — the one default hap-cli did not fill. Buttons were
pressed with `record run-action` where the server lets the API press them (Won, New Quotation); the stage buttons,
Lost and Restore are limited to certain views, so their workflows were run on the record with `workflow trigger`.
Every result was read back with `record get`; workflow paths from the run history (`approval history`).

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Qualified on A (New) | Qualified, Open, 40 % | **Pass** |
| 2 | Proposition on A | Proposition, 70 % | **Pass** |
| 3 | **Won** pressed on A | Stage Won, Status Won, Active, 100 %, Closed On now | **Pass** (22:07:14) |
| 4 | Proposition on the won A | Proposition, Open, 70 %, Closed On cleared | **Pass** — the button's own workflow clears it |
| 5 | §3.4 on every button move (8 runs) | takes *Neither*, writes nothing | **Pass** — every run ends at the branch |
| 6 | C's Stage set to Won through the API | §3.4 *Mark it won*: Won, Active, 100 %, Closed On | **Pass** |
| 7 | C's Stage set back to Qualified through the API | §3.4 *Open it again*: Open, Closed On cleared | **Pass** — Probability stays 100 (difference 2) |
| 8 | **Lost** on B (reason set as the button's form would, then its workflow) | Lost, inactive, 0 %, Closed On, reason kept | **Pass** |
| 9 | **Restore** on B | Open, active, Closed On cleared; §3.5 clears the reason | **Pass** — §3.5 ran *Clear the lost reason* |
| 10 | C lost, then its Stage set to Won through the API | Won, active, 100 %, new Closed On, reason cleared | **Pass** |
| 11 | **New Quotation** pressed on A | a quotation for the TEST customer, linked to A both ways | **Fail, fixed** — v1 made **S00154** with everything but the link (Opportunity *Deleted*, §3.2). v2 made **S00155**: Customer, **Opportunity A**, Salesperson, Sales Teams *Sales*, Source Document = A's name, owner, Status Quotation, date, Invoice Address, pricelist, Shah Alam warehouse; A's *Orders* lists it |
| 12 | New Quotation on D (no customer) | button off; the workflow, run anyway, makes nothing and tells who asked | **Pass** — the server answers *off* for D; the run took *Tell who asked*; no order |
| 13 | Buttons on lost B, from the *Lost* view | Restore on; Won, Lost, New Quotation not offered | **Pass** |
| 14 | S00154's Opportunity set to A through the API (a link made by hand) | A's *Orders* lists S00154 and S00155 | **Pass** |
| 15 | The views' filters, counted with the pivot by view (the listing returns nothing, §2.3) | *Lost*: lost leads · *My Pipeline*: my open or won · *Pipeline*: every active | **Pass** — Lost 2 (B and *TEST MY - New sales enquiry*), My Pipeline 3 (A, C, D), Pipeline 20 of 22 |
| 16 | The views' rows through a listing | the leads | **Fail, not fixed** — no listing returns any lead (§2.3) |
| 17 | *Lead Rotting Alert* | a notice after the stage's *Days to rot* | **Not run** — it did not start on any of today's stage changes (every stage has 0 days, which Odoo treats as off); last run 23 Sep 2026 |
| 18 | The two CRM roles see the new objects | the board, the button, the two controls | **Fail, not fixed** — the button and controls yes; **the *Pipeline* view no** (§3.6); granting it is a role change |

**14 pass · 3 fail (11 fixed; 16 and 18 the owner's — the listing and the view grant) · 1 not run.** Side effects: the two quotations are TEST
orders with no lines (Nothing to Invoice, Nothing to Deliver, no delivery made); one workflow notice to the owner's
account (test 12).

## 6 · What only a browser can show

Not done in this run — no browser was used.

1. **Do the Leads boards and tables show any lead?** (§2.3). If not, the CRM screens are empty for everyone.
2. *Pipeline* and *My Pipeline* draw a column per stage in order, *Proposition* folded; can a card be dragged to
   another column (Stage is read-only on the form)? If it can, §3.4 makes a drop on *Won* a win.
3. **New Quotation**: the dialog, the toast, and S00155 opened from lead A's *Orders*.
4. The Orders form shows **Opportunity** (row 10000), the lead's form shows **Orders** (row 9999) — both to be placed.
5. The Opportunity picker on an order lists leads **by stage name** (§2.3).
6. *Lost*'s reason dialog; *Restore* on a lost lead opened from *Lost*; the notice of test 12 in the Workflow inbox.
7. The existing rule *show child table* (Similar Leads) and the existing *Quotation* button (an unlinked order
   through the Contact).

## 7 · Found while building

- **The MCP's `batch_create_process_nodes` writes a relation set with `{kind: "record", node: <trigger>}` as the
  node's own id** (`["<nodeId>"]`): the record saves, the relation reads *Deleted*, and nothing errors. Use the
  record's **Record ID** — `nodeId` = the step, `fieldValueId` = `rowid` — as Purchase's *Create Bill* does; hap-cli's
  `workflow node save-action` can rewrite one step in place.
- **`save-action` refuses the field entries `node get` returns** until the keys `require`, `hide`,
  `allowAddOptions`, `richText`, `dataSource` and `subFields` are taken out (`workflow_node_dsl.py:774`).
- **A workflow search on Record ID stores condition `1`** through the MCP; hap-cli's table says the text family has
  no `9` ("equals" is `1`), and it matched in every run here.
- **`record run-action` can press only the buttons shown in every view**; a button limited to views (*Restore*, the
  stage buttons) is refused by name. `workflow trigger <process> -s <row>` runs its workflow instead.
- **`custom-actions --record-id` answers per record** — *off* for a failed condition, and a lost lead's Won and Lost
  left out of the answer altogether.
- **hap-cli's `record create` fills the form's static defaults but not a static Relation default** (Leads' Stage
  *New*), so a lead made through the API has no stage until one is written.
- **A new view is not visible to a role that grants views one by one** until the role is edited.
- **The MCP's `create_view` takes no column order for a board**; `view update … --edit-ad-keys navsorts` sets it.
- **Another session worked in the app at the same time** (Purchase workflows changed 22:14–22:17 by the owner's
  account) — the controls of Orders and Leads were compared again at the end and had not moved.

## 8 · The owner's decisions — 14 Dec 2026, late: "accept all recommendations"

Recorded as given (`DECISIONS.md` › *CRM close-out decisions*). Carried out the same evening through hap-cli; each
control change was one save pinned to the version it read and proved by `common.control_signature`.

| # | Decision | What was done | Proof |
|---|---|---|---|
| 1 | Make *Opportunity* the title field again; if Leads still lists nothing, raise it with Nocoly support | **Done**: Opportunity `attribute` 1, Stage Name 0 (pinned save, 32 controls compared, only these two moved). **The listings still return 0** — hap-cli, the MCP and `GetFilterRows`, with and without a view; Leads' feature switches match Lost Reasons', which lists fine. So the title was not the cause. **The support note is drafted for the owner to send** (`CLOSE-OUT-CRM-2026-12.md`) | test 19 |
| 8 | Stage buttons and Restore on the other views | **Done**: New, Qualified, Proposition and Won (stage) now show on a lead opened from *My Pipeline*, *Pipeline* and *All Opportunities*; Restore from *Lost* and *All Opportunities*. Each button re-saved whole with only `isAllView` and its views changed | test 21 |
| 9 | Disable the old *Quotation* button | **Done**: it shows in no view (`isAllView` 0, no views); the button and its settings are kept. To bring it back, show it in all views | test 21 |
| 11 | Rename Leads' old one-way *Orders* | **Done**: *ZZ obsolete – Orders (one-way)* `6ab0cb5de43d174ab375368d`, **deleted 15 Dec 2026** (owner's word; Leads 32 → 31, the only other change the copies of Leads' field list inside Parent, Similar Leads and Orders' Opportunity) (pinned save; *Parent* and *Similar Leads*, relations to Leads itself, differ only in their copy of that name) | — |
| 12 | Tick Active on the five Mediums | **No change was needed** — the record log shows Active was already ticked on all five (my writes stored 1 over 1). **The finding was wrong**: the listing returns this checkbox as 0, `record get` and the filters read 1. *test campaign* likewise | test 23 |
| 13 | Show the Lost Reason on a lost lead | **Done**: Lost Reason's permission hidden → visible (pinned save); rule **Lost Reason shows on a lost opportunity** `6b1fffa66833155b66a6378e` (show · Status is Lost) | test 20 |
| 14 | One CRM tidy-up as a batch | **Done**: see below | tests 22, 24 |
| 2 · 3 · 4 | Status kept; Recurring Plans kept hidden; Campaigns' Stage and Tags *Not built now* until the Marketing apps (Phase 9), the three UTM worksheets left in CRM › Configuration | recorded | — |
| 5 · 7 · 10 | Role members and the *Pipeline* view grant; the browser checks; placement and descriptions | **the owner's** (in the browser) | — |
| 6 | Demo leads after 1 | **waiting** — 1 is not settled, so seeded leads could not be seen | — |

**The tidy-up (decision 14):**

- **Stages**: Proposition unfolded; Won's Sequence 4 → 70 — now Odoo's four exactly.
- ***No duplicates* off** on Stages' Stage Name, Lost Reasons' Description, Recurring Plans' Plan Name and Sales Teams'
  Sales Team (one pinned save each, 7 · 2 · 4 · 7 controls compared, only that switch moved). CRM Tags, Mediums and
  Sources keep it, as Odoo does; Campaigns' stays on the name (14 #13, left as recorded in decision 4).
- **Sources**: Livechat, Facebook, X, LinkedIn, Instagram, YouTube added — Odoo's 14.
- **Sales Teams**: Enterprise, SMB, Channel Partners, Online added, and Website and Point of Sale added archived —
  Odoo's 7, plus Teh Li Wei's *Test* (the owner's to ask about).
- **Archive / Unarchive** on Lost Reasons, Recurring Plans, Sales Teams, Campaigns and Mediums, as Payment Terms has
  them: *Archive* asks "Are you sure that you want to archive this record?" and is on while Active is ticked;
  *Unarchive* while it is not; each runs a one-step workflow that writes Active. An **Archived** view beside each, and
  **the main view now shows active records only** (its filter was empty; nothing else in it changed).

| Worksheet | Archive · workflow | Unarchive · workflow | Archived view |
|---|---|---|---|
| Lost Reasons | `6b2001166833155b66a637ab` · `6b200116a7d279fdd1bd534e` | `6b20011b6833155b66a637b1` · `6b20011ba7d279fdd1bd5385` | `6b2001217b41a95eb722bc1b` |
| Recurring Plans | `6b200130e65be97d2483838a` · `6b2001309f49f7a967fd099c` | `6b2001366833155b66a637f2` · `6b2001367550ca82e61e9635` | `6b20013c6833155b66a637f6` |
| Sales Teams | `6b200143050e3b2a11d0d123` · `6b2001439f49f7a967fd0a3b` | `6b2001497b41a95eb722bc4d` · `6b2001499f49f7a967fd0a72` | `6b20014fe65be97d248383ac` |
| Campaigns | `6b200157a62994a5e39a3f20` · `6b200157a7d279fdd1bd555c` | `6b20015ca62994a5e39a3f22` · `6b20015c37de72479dfef3f9` | `6b2001626833155b66a637fe` |
| Mediums | `6b200169a62994a5e39a3f4e` · `6b2001697550ca82e61e9920` | `6b20016fe65be97d248383c4` · `6b20016fa7d279fdd1bd562b` | `6b200175050e3b2a11d0d156` |

The new Archived views, like *Pipeline*, are **not granted to the two CRM roles** (views are granted one by one —
decision 5).

### 8.1 · Tests of the decisions

| # | What | Expected | Result |
|---|---|---|---|
| 19 | Every Leads listing after the title change | the 22 leads | **Fail, not fixed** — still 0 everywhere; raise with Nocoly support |
| 20 | hap-cli's form check on Lost Reason: lost lead B, then open lead A | B accepts a reason; A refuses it, naming the new rule | **Pass** — A's write was refused by *Lost Reason shows on a lost opportunity* and nothing stored |
| 21 | Buttons per record (`custom-actions --record-id`) on lead A (Proposition) from *All Opportunities* and *Pipeline* | the stage buttons there, Proposition off; Restore off; *Quotation* gone | **Pass** — after one fix: the first re-save **emptied the stage buttons' Stage condition** (values sent back as `{"id","name"}` text) and dropped *Quotation*'s relation (`addRelationControl` must go back as `addRelationControlId`); both re-saved from the backup with plain ids, then every key matched the original apart from the views. The conditions were empty for about a minute |
| 22 | Archive and Unarchive on *TEST CRM 25 lost reason* | Archive: Active 0, main view 4 → 3, Archived 1, only Unarchive offered; Unarchive: back | **Pass** |
| 23 | Mediums' Active by `record get`, by a filter, and in the record log | 1 everywhere | **Pass** — the listing alone shows 0 |
| 24 | Sales Teams' views after the seed | main 6, Archived = Website and Point of Sale | **Pass** |

**All tests, 1–24: 19 pass · 4 fail (11 fixed; 16, 18 and 19 the owner's) · 1 not run.**

### 8.2 · Found while carrying them out

- **The title field does not decide whether Leads lists** — ruled out by changing it.
- **A record listing can misread a checkbox**: Mediums' and Campaigns' Active come back 0 from every listing while
  `record get`, a filter on Active and the record log say 1. Never take a checkbox's value from a listing alone.
- **Re-saving a custom button through `create-custom-action --config` is not round-trip safe**: a relation condition's
  values come back as `{"id","name"}` text and must be sent as record ids, or the condition is emptied; and the read's
  `addRelationControl` must be sent as `addRelationControlId`, or the button loses its relation. Read the button back
  and compare every key.
- **A rule saved with hap-cli's `eq` on a single select stores filter type 51**; the Purchase rules, proved in the
  browser, store 2. Save the stored shape with `filterType` 2.

## Whole-app browser test, 20 Dec 2026 — the Lost dialog (`TEST-RUN-2026-12.md` F10-1)

*Lost* asks for a Lost Reason while the lead is still Open, but the rule of decision 13 (`6b1fffa66833155b66a6378e`) showed
Lost Reason only when Status was Lost, so the dialog opened empty and took no reason. The rule now shows it when Status is
**Open or Lost** (won leads still hide it) and is renamed **Lost Reason shows on an open or lost opportunity** (hap-cli,
read back). Retested in the browser: Lost asked for the reason, the lead moved to the Lost view, and Restore cleared the
reason (*A restored opportunity drops its lost reason*). Before the fix the run's recovery step pressed the empty
dialog's OK once, losing a TEST QA lead with no reason; it was restored.

