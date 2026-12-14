# 25 · CRM — requirements, build and tests

| | |
|---|---|
| Odoo models | `crm.lead` · `crm.stage` · `crm.lost.reason` (+ `sale.order.opportunity_id` from `sale_crm`) |
| Odoo menus | CRM › Sales › **My Pipeline** (the kanban) · CRM › Configuration › Pipeline › Stages, Tags, Lost Reasons |
| Reference | **[19.0]** the source under `addons/crm/`, `addons/sale_crm/` · **[tenant]** `nocoly/reference/odoo-19.4/crm.*.md`, extracted from casimir.odoo.com (saas~19.4) before it closed. Each fact below says which |
| Status | **Phase 2 finished through the API on 14 Dec 2026** — built on top of Teh Li Wei's September build, append-only; tested through the API on TEST records. **Not UI-verified**: no browser was used. See §6 |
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
| **Leads** | `6aad111de43d174ab374fb5f` | **0** (both read paths) | 23 business controls. Views *My Pipeline* (**kanban by Stage**), *Forecast* (kanban by Month), *All Opportunities* (table grouped by Stage), *Lost*. Buttons Won, Lost, Quotation, Schedule Activity, Restore, Apply Activity Plan and four stage buttons. 8 workflows, all published |
| Stages | `6aacb0f0805aef7032869597` | 4 | New 1 · Qualified 2 · Proposition 3 (folded) · Won 4 (Is Won) |
| Lost Reasons | `6aacb149e43d174ab374e721` | 3 | Not enough stock · We don't have people/skills · Too expensive — all active |
| Sales Teams | `6aad0f727d58b0f4493141c4` | 2 | *Test*, *Sales* |
| Campaigns | `6aad0f8f7d58b0f4493141ce` | 1 | *test campaign* (inactive) |
| Mediums | `6aad0f92e54d2a34fa4e5808` | 5 | Direct · Email · Phone · Social Media · Website — **all five read Active unticked** |
| Sources | `6aad0f95bd43f55762c75833` | 8 | Google · Mass Mailing · Newsletter · Monster · Glassdoor · Craigslist · Survey · Referral |
| CRM Tags | `6aad0f99e43d174ab374fb05` | 1 | *testtest* |
| Recurring Plans | `6aacfa43e43d174ab374f862` | 0 | now under **Activities**, hidden from the menu |

**The menu has moved since 14**: CRM holds Leads and a *Configuration* group of Sales Teams, Campaigns, Mediums,
Sources, CRM Tags, Lost Reasons and Stages. Recurring Plans sits hidden in the Activities group.

### Leads, field by field (before this run)

`*` required. Permission: *hidden* = never on the form; *read-only*.

| Field | Alias | Type | Id | Note |
|---|---|---|---|---|
| *Opportunity | `name` | Text, title | `6aad111d7d58b0f449314221` | |
| *Stage | `stage_id` | Relation → Stages, dropdown | `6aad117ce54d2a34fa4e5841` | **hidden and read-only**, default *New*; moved only by the stage buttons |
| Stage Name | — | Lookup of the stage's name | `6ab34d17e54d2a34faaaa6bd` | hidden |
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
| New · Qualified · Proposition · Won (group *Pipeline Stage*) | `6ab3443de54d2a34faaaa4e7` · `6ab347597d58b0f4498fd6d4` · `6ab3475a7d58b0f4498fd6d6` · `6ab3475bbd43f55762240a11` | Active, and the lead is in another stage | the Stage, Status (Open, or Won for Won), Active, Probability 10 / 40 / 70 / 100 — `6ab3443d789584ded34a0d34` · `6ab34759789584ded34a29af` · `6ab3475a789584ded34a29c3` · `6ab3475b789584ded34a29cf` |
| Quotation | `6ab0cbf4bd43f55762c78575` | always | none — it opens a new order **through the Contact's own orders**, so the order is **not linked to the lead** |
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

**Found since 14:** all five Mediums read Active **unticked** (the control's default is ticked — added after the
records, or archived); Won's Sequence is 4 where Odoo's is 70 (same order); Leads' hidden one-way *Orders*; the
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
