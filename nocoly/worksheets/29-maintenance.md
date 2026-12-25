# 29 · Maintenance — requirements, build and tests

| | |
|---|---|
| Odoo models | `maintenance.request` · `maintenance.equipment` · `maintenance.equipment.category` · `maintenance.team` (· `maintenance.stage`, see §4) |
| Odoo menus | Maintenance › **Maintenance Requests** (board by stage) · **Equipment** · Configuration › **Maintenance Teams**, **Equipment Categories**, Maintenance Stages |
| Reference | **[19.0]** the source only: `addons/maintenance/models/maintenance.py`, `data/maintenance_data.xml`, `data/mail_message_subtype_data.xml`. No tenant extract |
| Status | **Built and tested through the API on 15 Dec 2026** — 10 tests, all pass. **Not UI-verified** |
| Live | App **EMS**, new section **Maintenance** `6b201b3e7d1d8660ac2b8895`, at the foot of the menu (placement is the owner's) |
| Built by | Claude, through the Nocoly MCP and hap-cli, 15 Dec 2026, 00:36–00:42 app time |

---

## 1 · What Odoo does [19.0]

| Odoo | Where | What it does |
|---|---|---|
| Stages | `maintenance.py:10-20`; `maintenance_data.xml` | a worksheet of stages; Odoo ships **New Request**, **In Progress**, **Repaired** (done) and **Scrap** (done) |
| Request | `:181-256` | Subjects (required), Description, Request Date (today), Created by User, Category (the equipment's), Equipment, Technician (the equipment's technician, else its category's responsible, `:302`), Stage, Priority (Very Low · Low · Normal · High), Maintenance Type (Corrective / Preventive), Scheduled Date, Duration (hours), Team (**required**, default the equipment's or the first team, `:294`), Close Date, recurrence |
| Close Date | `write`, `:351-353` | a stage marked done sets Close Date to today; any other stage clears it |
| Equipment | `:110-146` | Equipment Name, Equipment Category, Maintenance Team, Technician, Owner, Assigned Date, Vendor, Vendor Reference, Model, Serial Number, Cost, Warranty Expiration Date, Scrap Date, Note; its Maintenance (requests) |
| Category | `:23-47` | Category Name, Responsible (default the user), Comments; its Equipment |
| Team | `:404-426` | Team Name, Team Members; Odoo ships **Internal Maintenance** (`mail_message_subtype_data.xml:41`) |

## 2 · Fields

| Worksheet | Id | Fields (`*` required) and ids |
|---|---|---|
| **Maintenance Requests** (`maintenance_request`) | `6b201b646833155b66a63e15` | *Subjects (title) `6b201b64a62994a5e39a450d` · Stage `…450e` — New Request `283638f5-e8ab-4375-b64c-543af6dd531d` (default), In Progress `7268806b-ce5a-4660-b070-5f8d26052a7a`, Repaired `2c686357-5968-4197-8113-35c401d4554f`, Scrap `01acd12d-39f8-4bcf-bc2d-0aca93d08a22` · Equipment `…450f` (two-way) · Request Date `…4511` (today) · Maintenance Type `…4512` — Corrective (default) `ced10ca9-1448-40b2-94f6-dfa6332b3e50`, Preventive `2da7870b-1ff2-4ab7-8582-a902e53b844c` · Priority `…4513` · *Team `…4514` (form default the equipment's) · Technician `…4516` (form default the equipment's) · Created by User `…4517` (read-only, the maker) · Scheduled Date `…4518` · Duration `…4519` (hours) · Close Date `…451a` (read-only) · Description `…451b` |
| **Equipment** (`maintenance_equipment`) | `6b201b567b41a95eb722c1dc` | *Equipment Name `6b201b567b41a95eb722c1e6` · Equipment Category `…c1e7` (two-way) · Maintenance Team `…c1e9` · Technician `…c1eb` · Owner `…c1ec` · Assigned Date `…c1ed` · Vendor `…c1ee` (→ Contacts, one-way) · Vendor Reference `…c1f0` · Model `…c1f1` · Serial Number `…c1f2` · Cost `…c1f3` · Warranty Expiration Date `…c1f4` · Scrap Date `…c1f5` · Note `…c1f6` · **Maintenance** `6b201b64a62994a5e39a4510` (its requests) |
| **Equipment Categories** | `6b201b457b41a95eb722c1d2` | *Category Name `6b201b456833155b66a63e03` · Responsible `…3e04` (current user) · Comments `…3e05` · Equipment `6b201b567b41a95eb722c1e8` |
| **Maintenance Teams** | `6b201b41050e3b2a11d0d681` | *Team Name `6b201b41e65be97d248387e6` · Team Members `…87e7` |

No existing worksheet changed: the one relation to one (Equipment › Vendor → Contacts) is one-way; Contacts read the
same before and after (61 controls, id by id).

## 3 · Automations and views — all published

| Workflow | Id | Does |
|---|---|---|
| **A request made without the form gets the form's defaults** | `6b201b7f406cffbe8aa6f75c` | each only where empty: Stage New Request, Request Date today, Created by User = maker, Maintenance Type Corrective; and, when an equipment is given, its Team and Technician |
| **A done stage sets the close date; leaving it clears it** | `6b201b82406cffbe8aa6f771` | Stage Repaired or Scrap → Close Date today; any other → cleared (Odoo's `write`) |

Views: Maintenance Requests › **Maintenance Requests** `6b201ba9e65be97d24838802` (board by Stage, first; card Equipment,
Technician, Priority, Scheduled Date; quick filters Team, Technician, Maintenance Type) · **All Requests**
`6b201ba9a62994a5e39a454b` (table, newest first) · **Calendar** `6b201ba97b41a95eb722c221` (by Scheduled Date).
Equipment › **Equipment** `6b201bac6833155b66a63e5c`. No buttons: the stage is moved on the board or the form, as in Odoo.

## 4 · Not built now, and differences from Odoo

| What | Why |
|---|---|
| **Maintenance Stages as a worksheet** | Stage is a dropdown of Odoo's four shipped stages: a stages worksheet would be empty until seeded, and seeding non-TEST data was not approved. Owner's choice (close-out): keep the dropdown, or a worksheet seeded with the four |
| Odoo's shipped team **Internal Maintenance** | not seeded (same reason); a request needs a team, so one must be made before use — the owner's |
| Technician from the category's responsible when the equipment has none | the equipment's technician only |
| Preventive maintenance recurrence, Kanban State, Archive, Category from the equipment, Current Maintenance / MTBF / MTTR figures, Instructions (PDF, Google Slides) | not in the core |
| Employees and departments on equipment (`hr_maintenance`) | no Employees worksheet (Phase 7) |

1. **Stage is a dropdown**: the stages cannot be renamed, reordered or added to without a control change.
2. **Team is required on the form only**; a request made by the API without an equipment has no team.

## 5 · Tests — 15 Dec 2026, 00:39–00:41 app time, through the API

TEST team, category, equipment *TEST Maintenance 29 - drill press* (technician and team set) and two requests.

| # | What | Expected | Result |
|---|---|---|---|
| 1 | Request with only Subjects and Equipment | Stage New Request, Request Date today, Created by User, Corrective; Team and Technician from the equipment | **Pass** |
| 2 | Request with only Subjects | the same, no Team or Technician, and the run does not stop | **Pass** |
| 3 | Stage → In Progress | no Close Date | **Pass** |
| 4 | Stage → Repaired | Close Date today | **Pass** |
| 5 | Back to In Progress | Close Date cleared | **Pass** |
| 6 | Stage → Scrap | Close Date today | **Pass** |
| 7 | The equipment's Maintenance table | lists the request | **Pass** |
| 8 | The category's Equipment table | lists the drill press | **Pass** |
| 9 | Each worksheet opens on its new view | Maintenance Requests board, Equipment | **Pass** (view order read back) |
| 10 | Contacts after the build | unchanged | **Pass** |

**10 tests, all pass.** Browser checks for the owner: the request board (can a card be dragged between stages?), the
calendar.
